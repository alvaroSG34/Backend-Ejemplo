# Configurar Neon Postgres para `Backend-Ejemplo`

Resumen rápido:

- Crear una base de datos en Neon (https://neon.tech) y copiar la connection string.
- Poner la connection string en la variable de entorno `DATABASE_URL` (localmente o en DigitalOcean App Platform).
- Generar/el desplazar Prisma schema y ejecutar el seed.

Pasos detallados:

1) Crear proyecto en Neon

- Regístrate/ingresa en https://neon.tech
- Crea un nuevo "Project" y una Branch (por ejemplo `main`).
- Copia la connection string (URI). Debe verse similar a:

  postgres://<user>:<password>@<host>:5432/<database>?sslmode=require

2) Localmente: crear `.env` con la URI

```bash
cd Backend-Ejemplo
cp .env.example .env
# edita .env y pega tu DATABASE_URL
```

3) Generar Prisma Client y aplicar esquema

Prisma en este proyecto usa `DATABASE_URL` desde `.env`.

```bash
# Instala dependencias (si no están)
npm ci

# Generar cliente Prisma
npx prisma generate

# Aplicar el esquema a la BD (equivalente a migraciones ligeras)
npx prisma db push --preview-feature

# (Opcional) Ejecutar el seed si quieres datos de ejemplo
npm run db:seed
```

Nota: Neon puede requerir opciones SSL en la URI; generalmente Neon ya incluye `?sslmode=require`.

4) En DigitalOcean App Platform

- En tu App → Settings → Environment Variables añade `DATABASE_URL` con la URI de Neon.
- En "Deploy" puedes añadir un "Build Command" y/o un "Run Command" según `package.json`:
  - Build command: `npm run build`
  - Run command: `npm run start:prod` (o `node dist/main`)
- Para ejecutar `prisma db push` y `db:seed` en la BD gestionada puedes usar:
  - Un "One-off Deployment" / Console desde App Platform que ejecute `npx prisma db push` y `npm run db:seed`, o
  - Ejecutarlos localmente apuntando `DATABASE_URL` a Neon, o
  - Crear un `worker` que corra los comandos de inicialización.

5) Pruebas rápidas

```bash
# Build local docker image (si usas Docker)
docker build -t backend-ejemplo:latest .

# Run with Neon env
docker run -e DATABASE_URL="postgres://..." -p 3000:3000 backend-ejemplo:latest
```

Solución de problemas
- Si Prisma no se conecta: revisa que la URI incluya credenciales correctas y `sslmode=require`.
- Si el deploy falla por falta de variables, verifica en App Platform que `DATABASE_URL` esté definida como secret.
