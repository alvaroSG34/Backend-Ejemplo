const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function upsertMateria(codigo, nombre) {
  let m = await prisma.materia.findFirst({ where: { codigo } });
  if (!m) {
    m = await prisma.materia.create({ data: { codigo, nombre } });
    console.log('Created materia', codigo);
  }
  return m;
}

async function main() {
  try {
    // Ensure grupo Z1 exists
    const grupoSigla = 'Z1';
    let grupo = await prisma.grupo.findUnique({ where: { sigla: grupoSigla } });
    if (!grupo) {
      grupo = await prisma.grupo.create({ data: { sigla: grupoSigla } });
      console.log('Created grupo', grupoSigla);
    }

    // Define 5 materias (code => name)
    const materias = [
      { codigo: 'MAT101', nombre: 'Calculo I' },
      { codigo: 'LIN100', nombre: 'INGLES TECNICO I' },
      { codigo: 'INF119', nombre: 'ESTRUCTURAS DISCRETAS' },
      { codigo: 'INF110', nombre: 'INTRODUCCION A LA INFORMATICA' },
      { codigo: 'FIS100', nombre: 'FISICA I' }
    ];

    // Upsert materias and materiaGrupo
    const materiaGrupoIds = [];
    for (const mm of materias) {
      const materia = await upsertMateria(mm.codigo, mm.nombre);
      // create materiaGrupo if not exists
      let mg = await prisma.materiaGrupo.findFirst({ where: { materiaId: materia.id, grupoId: grupo.id } });
      if (!mg) {
        mg = await prisma.materiaGrupo.create({ data: { materiaId: materia.id, grupoId: grupo.id } });
        console.log('Created materiaGrupo for', mm.codigo);
      }
      materiaGrupoIds.push(mg.id);
    }

    // Ensure periodo exists (2026-1)
    const periodoNombre = '2026-1';
    let periodo = await prisma.periodo.findFirst({ where: { nombre: periodoNombre } });
    if (!periodo) {
      // set fechaDesde/fechaHasta as placeholder
      const desde = new Date('2026-02-01');
      const hasta = new Date('2026-07-31');
      periodo = await prisma.periodo.create({ data: { nombre: periodoNombre, fechaDesde: desde, fechaHasta: hasta } });
      console.log('Created periodo', periodoNombre);
    }

    // Create 50 estudiantes and boletas
    const total = 50;
    for (let i = 1; i <= total; i++) {
      const registro = String(20261000 + i); // e.g., 20261001...
      const nombre = `Estudiante Test ${i}`;
      const telefono = `+59170000${String(1000 + i).padStart(6, '0')}`; // dummy phone

      // Upsert estudiante by registro
      let estudiante = await prisma.estudiante.findUnique({ where: { registro } });
      if (!estudiante) {
        estudiante = await prisma.estudiante.create({ data: { nombre, registro, telefono } });
        console.log('Created estudiante', registro);
      }

      // Create boleta
      const qrToken = crypto.createHash('sha256').update(registro + Date.now()).digest('hex');
      const boleta = await prisma.boleta.create({ data: { estudianteId: estudiante.id, periodoId: periodo.id, qrToken } });

      // Link the 5 materias
      for (const mgId of materiaGrupoIds) {
        await prisma.boletaGrupo.create({ data: { boletaId: boleta.id, materiaGrupoId: mgId } });
      }

      console.log(`Boleta ${boleta.id} created for estudiante ${registro} with ${materiaGrupoIds.length} materias`);
    }

    console.log('Seeding finished');
  } catch (err) {
    console.error('Seed error', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
