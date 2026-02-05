"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const uuid_1 = require("uuid");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting seed...\n');
    await prisma.boletaGrupo.deleteMany();
    await prisma.boleta.deleteMany();
    await prisma.materiaGrupo.deleteMany();
    await prisma.materia.deleteMany();
    await prisma.grupo.deleteMany();
    await prisma.periodo.deleteMany();
    await prisma.estudiante.deleteMany();
    console.log('✅ Cleaned existing data\n');
    const periodos = await Promise.all([
        prisma.periodo.create({
            data: {
                nombre: '2024-I',
                fechaDesde: new Date('2024-02-01'),
                fechaHasta: new Date('2024-06-30'),
            },
        }),
        prisma.periodo.create({
            data: {
                nombre: '2024-II',
                fechaDesde: new Date('2024-08-01'),
                fechaHasta: new Date('2024-12-15'),
            },
        }),
        prisma.periodo.create({
            data: {
                nombre: '2025-I',
                fechaDesde: new Date('2025-02-01'),
                fechaHasta: new Date('2025-06-30'),
            },
        }),
    ]);
    console.log(`✅ Created ${periodos.length} periodos`);
    const grupos = await Promise.all([
        prisma.grupo.create({ data: { sigla: 'A' } }),
        prisma.grupo.create({ data: { sigla: 'B' } }),
        prisma.grupo.create({ data: { sigla: 'C' } }),
        prisma.grupo.create({ data: { sigla: 'D' } }),
    ]);
    console.log(`✅ Created ${grupos.length} grupos`);
    const materias = await Promise.all([
        prisma.materia.create({
            data: { nombre: 'Cálculo I', nivel: 1 },
        }),
        prisma.materia.create({
            data: { nombre: 'Programación I', nivel: 1 },
        }),
        prisma.materia.create({
            data: { nombre: 'Física I', nivel: 1 },
        }),
        prisma.materia.create({
            data: { nombre: 'Cálculo II', nivel: 2 },
        }),
        prisma.materia.create({
            data: { nombre: 'Programación II', nivel: 2 },
        }),
        prisma.materia.create({
            data: { nombre: 'Base de Datos', nivel: 3 },
        }),
        prisma.materia.create({
            data: { nombre: 'Redes de Computadoras', nivel: 3 },
        }),
    ]);
    console.log(`✅ Created ${materias.length} materias`);
    const materiasGrupos = await Promise.all([
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[0].id,
                grupoId: grupos[0].id,
                horario: 'Lun-Mie-Vie 08:00-09:30',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[0].id,
                grupoId: grupos[1].id,
                horario: 'Mar-Jue 10:00-12:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[1].id,
                grupoId: grupos[0].id,
                horario: 'Lun-Mie-Vie 10:00-11:30',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[1].id,
                grupoId: grupos[1].id,
                horario: 'Mar-Jue 14:00-16:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[1].id,
                grupoId: grupos[2].id,
                horario: 'Lun-Mie 16:00-18:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[2].id,
                grupoId: grupos[0].id,
                horario: 'Mar-Jue 08:00-10:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[2].id,
                grupoId: grupos[1].id,
                horario: 'Lun-Mie-Vie 14:00-15:30',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[3].id,
                grupoId: grupos[0].id,
                horario: 'Lun-Mie-Vie 09:30-11:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[3].id,
                grupoId: grupos[1].id,
                horario: 'Mar-Jue 16:00-18:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[4].id,
                grupoId: grupos[0].id,
                horario: 'Lun-Mie 18:00-20:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[4].id,
                grupoId: grupos[1].id,
                horario: 'Mar-Jue 18:00-20:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[5].id,
                grupoId: grupos[0].id,
                horario: 'Lun-Mie 08:00-10:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[5].id,
                grupoId: grupos[1].id,
                horario: 'Mar-Jue 10:00-12:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[5].id,
                grupoId: grupos[2].id,
                horario: 'Vie 08:00-12:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[6].id,
                grupoId: grupos[0].id,
                horario: 'Mar-Jue 14:00-16:00',
            },
        }),
        prisma.materiaGrupo.create({
            data: {
                materiaId: materias[6].id,
                grupoId: grupos[1].id,
                horario: 'Lun-Mie-Vie 16:00-17:30',
            },
        }),
    ]);
    console.log(`✅ Created ${materiasGrupos.length} materias-grupos`);
    const estudiantes = await Promise.all([
        prisma.estudiante.create({
            data: {
                nombre: 'Juan Carlos Pérez García',
                registro: '20190001',
                telefono: '78123456',
            },
        }),
        prisma.estudiante.create({
            data: {
                nombre: 'María Fernanda López Soto',
                registro: '20200015',
                telefono: '79234567',
            },
        }),
        prisma.estudiante.create({
            data: {
                nombre: 'Carlos Alberto Mendoza Ríos',
                registro: '20210023',
                telefono: '77345678',
            },
        }),
        prisma.estudiante.create({
            data: {
                nombre: 'Ana Lucía Vargas Torres',
                registro: '20220042',
                telefono: '76456789',
            },
        }),
    ]);
    console.log(`✅ Created ${estudiantes.length} estudiantes`);
    const boleta1 = await prisma.boleta.create({
        data: {
            estudianteId: estudiantes[0].id,
            periodoId: periodos[0].id,
            qrToken: (0, uuid_1.v4)(),
            boletasGrupos: {
                create: [
                    { materiaGrupoId: materiasGrupos[0].id },
                    { materiaGrupoId: materiasGrupos[2].id },
                    { materiaGrupoId: materiasGrupos[5].id },
                ],
            },
        },
    });
    const boleta2 = await prisma.boleta.create({
        data: {
            estudianteId: estudiantes[0].id,
            periodoId: periodos[1].id,
            qrToken: (0, uuid_1.v4)(),
            boletasGrupos: {
                create: [
                    { materiaGrupoId: materiasGrupos[7].id },
                    { materiaGrupoId: materiasGrupos[9].id },
                ],
            },
        },
    });
    const boleta3 = await prisma.boleta.create({
        data: {
            estudianteId: estudiantes[0].id,
            periodoId: periodos[2].id,
            qrToken: (0, uuid_1.v4)(),
            boletasGrupos: {
                create: [
                    { materiaGrupoId: materiasGrupos[11].id },
                    { materiaGrupoId: materiasGrupos[14].id },
                ],
            },
        },
    });
    const boleta4 = await prisma.boleta.create({
        data: {
            estudianteId: estudiantes[1].id,
            periodoId: periodos[0].id,
            qrToken: (0, uuid_1.v4)(),
            boletasGrupos: {
                create: [
                    { materiaGrupoId: materiasGrupos[1].id },
                    { materiaGrupoId: materiasGrupos[3].id },
                    { materiaGrupoId: materiasGrupos[6].id },
                ],
            },
        },
    });
    const boleta5 = await prisma.boleta.create({
        data: {
            estudianteId: estudiantes[1].id,
            periodoId: periodos[2].id,
            qrToken: (0, uuid_1.v4)(),
            boletasGrupos: {
                create: [
                    { materiaGrupoId: materiasGrupos[8].id },
                    { materiaGrupoId: materiasGrupos[10].id },
                    { materiaGrupoId: materiasGrupos[12].id },
                ],
            },
        },
    });
    const boleta6 = await prisma.boleta.create({
        data: {
            estudianteId: estudiantes[2].id,
            periodoId: periodos[2].id,
            qrToken: (0, uuid_1.v4)(),
            boletasGrupos: {
                create: [
                    { materiaGrupoId: materiasGrupos[0].id },
                    { materiaGrupoId: materiasGrupos[4].id },
                    { materiaGrupoId: materiasGrupos[5].id },
                ],
            },
        },
    });
    const boleta7 = await prisma.boleta.create({
        data: {
            estudianteId: estudiantes[3].id,
            periodoId: periodos[1].id,
            qrToken: (0, uuid_1.v4)(),
            boletasGrupos: {
                create: [
                    { materiaGrupoId: materiasGrupos[1].id },
                    { materiaGrupoId: materiasGrupos[3].id },
                ],
            },
        },
    });
    console.log(`✅ Created 7 boletas with enrolled subjects`);
    console.log('\n📊 Seed Summary:');
    console.log('================');
    console.log(`Periodos: ${periodos.length}`);
    console.log(`Grupos: ${grupos.length}`);
    console.log(`Materias: ${materias.length}`);
    console.log(`Materias-Grupos: ${materiasGrupos.length}`);
    console.log(`Estudiantes: ${estudiantes.length}`);
    console.log(`Boletas: 7`);
    console.log('\n🎫 QR Tokens generados:');
    const boletas = await prisma.boleta.findMany({
        include: {
            estudiante: { select: { nombre: true, registro: true } },
            periodo: { select: { nombre: true } },
        },
        orderBy: { id: 'asc' },
    });
    boletas.forEach((b) => {
        console.log(`  ${b.estudiante.registro} (${b.periodo.nombre}): ${b.qrToken}`);
    });
    console.log('\n✨ Seed completed successfully!\n');
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map