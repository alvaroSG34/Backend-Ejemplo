const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Adding codigo column to materias (if missing) and updating values');

  // Add column if not exists using raw SQL
  await prisma.$executeRawUnsafe(`ALTER TABLE materias ADD COLUMN IF NOT EXISTS codigo VARCHAR(20)`);

  // Map known names to codes (from BotWhatsapp dataset)
  const mapping = {
    'Preparacion y Evaluacion de proyectos': 'ECO449',
    'FISICA I': 'FIS100',
    'INTRODUCCION A LA INFORMATICA': 'INF110',
    'ESTRUCTURAS DISCRETAS': 'INF119',
    'Sistema de Información 2': 'INF412',
    'Redes 2': 'INF413',
    'Sistemas Operativos 2': 'INF423',
    'SISTEMAS EXPERTOS': 'INF428',
    'INGLES TECNICO I': 'LIN100',
    'Calculo I': 'MAT101'
  };

  for (const [name, code] of Object.entries(mapping)) {
    const res = await prisma.$executeRawUnsafe(`UPDATE materias SET codigo = $1 WHERE nombre = $2`, code, name);
    console.log(`Updated materias named '${name}' -> codigo=${code}`);
  }

  console.log('Done.');
}

main()
  .catch((e) => { console.error('Failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
