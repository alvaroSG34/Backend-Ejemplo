// Wipe database using Prisma Client (uses @prisma/client already installed in Backend-Ejemplo)
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting Prisma wipe (Backend-Ejemplo)');

  // Delete in order of dependencies
  await prisma.boletaGrupo.deleteMany();
  await prisma.boleta.deleteMany();
  await prisma.materiaGrupo.deleteMany();
  await prisma.materia.deleteMany();
  await prisma.grupo.deleteMany();
  await prisma.periodo.deleteMany();
  await prisma.estudiante.deleteMany();

  console.log('All target tables cleared via Prisma.');
}

main()
  .catch((e) => {
    console.error('Wipe failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
