const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Backend-Ejemplo using BotWhatsapp materias/grupos');

  // Data derived from BotWhatsapp DB
  const materias = [
    { codigo: 'ECO449', nombre: 'Preparacion y Evaluacion de proyectos' },
    { codigo: 'FIS100', nombre: 'FISICA I' },
    { codigo: 'INF110', nombre: 'INTRODUCCION A LA INFORMATICA' },
    { codigo: 'INF119', nombre: 'ESTRUCTURAS DISCRETAS' },
    { codigo: 'INF412', nombre: 'Sistema de Información 2' },
    { codigo: 'INF413', nombre: 'Redes 2' },
    { codigo: 'INF423', nombre: 'Sistemas Operativos 2' },
    { codigo: 'INF428', nombre: 'SISTEMAS EXPERTOS' },
    { codigo: 'LIN100', nombre: 'INGLES TECNICO I' },
    { codigo: 'MAT101', nombre: 'Calculo I' }
  ];

  const grupos = ['SA', 'SC', 'SB', 'Z1', '5A', 'XY'];

  // mappings: materia codigo -> grupo sigla
  const mappings = [
    { sigla: 'ECO449', grupo: 'SA' },
    { sigla: 'FIS100', grupo: 'Z1' },
    { sigla: 'INF110', grupo: 'Z1' },
    { sigla: 'INF119', grupo: 'Z1' },
    { sigla: 'INF412', grupo: 'SA' },
    { sigla: 'INF413', grupo: 'SA' },
    { sigla: 'INF423', grupo: 'SC' },
    { sigla: 'INF428', grupo: 'SB' },
    { sigla: 'LIN100', grupo: 'Z1' },
    { sigla: 'MAT101', grupo: 'Z1' }
  ];

  // Create periodos
  const periodo = await prisma.periodo.create({
    data: {
      nombre: '2026-I',
      fechaDesde: new Date('2026-02-01'),
      fechaHasta: new Date('2026-06-30')
    }
  });

  // Create grupos (idempotent)
  const createdGrupos = {};
  for (const g of grupos) {
    let gr = await prisma.grupo.findUnique({ where: { sigla: g } });
    if (!gr) {
      gr = await prisma.grupo.create({ data: { sigla: g } });
    }
    createdGrupos[g] = gr;
  }

  // Create materias
  const createdMaterias = {};
  for (const m of materias) {
    // Try to find by codigo if present, otherwise by nombre
    let mat = null;
    if (m.codigo) mat = await prisma.materia.findFirst({ where: { codigo: m.codigo } });
    if (!mat) mat = await prisma.materia.findFirst({ where: { nombre: m.nombre } });
    if (!mat) {
      mat = await prisma.materia.create({ data: { nombre: m.nombre, codigo: m.codigo } });
    } else {
      // Ensure codigo is set if missing
      if (m.codigo && !mat.codigo) {
        mat = await prisma.materia.update({ where: { id: mat.id }, data: { codigo: m.codigo } });
      }
    }
    createdMaterias[m.codigo] = mat;
  }

  // Create materiaGrupo mappings (one mapping per mapping entry)
  const createdMateriaGrupos = {};
  for (const map of mappings) {
    const materia = createdMaterias[map.sigla];
    const grupo = Object.values(createdGrupos).find(g => g.sigla === map.grupo);
    if (!materia || !grupo) continue;
    // Create materiaGrupo only if missing to be idempotent
    let mg = await prisma.materiaGrupo.findFirst({ where: { materiaId: materia.id, grupoId: grupo.id } });
    if (!mg) {
      mg = await prisma.materiaGrupo.create({
        data: {
          materiaId: materia.id,
          grupoId: grupo.id,
          horario: 'Horario por definir'
        }
      });
    }
    createdMateriaGrupos[`${map.sigla}_${map.grupo}`] = mg;
  }

  // Create example estudiantes
  const estudiantes = [];
  for (let i = 1; i <= 6; i++) {
    const est = await prisma.estudiante.create({
      data: {
        nombre: `Alumno Ejemplo ${i}`,
        registro: `2026${String(1000 + i)}`,
        telefono: `78123${100 + i}`
      }
    });
    estudiantes.push(est);
  }

  // Create boletas for students with some materiaGrupo enrollments
  for (const [idx, est] of estudiantes.entries()) {
    const boleta = await prisma.boleta.create({
      data: {
        estudianteId: est.id,
        periodoId: periodo.id,
        qrToken: uuidv4(),
        boletasGrupos: {
          create: [
            { materiaGrupoId: Object.values(createdMateriaGrupos)[idx % Object.keys(createdMateriaGrupos).length].id }
          ]
        }
      }
    });
    console.log(`Created boleta ${boleta.id} for estudiante ${est.registro}`);
  }

  console.log('Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
