# Migración: Eliminación de qr_token

## 📋 Resumen

Se eliminó el campo `qr_token` del sistema de boletas ya que es **redundante** con el sistema de encriptación implementado.

## 🔄 Cambios Realizados

### 1. Schema de Prisma (`prisma/schema.prisma`)

**ANTES:**
```prisma
model Boleta {
  id            Int      @id @default(autoincrement())
  estudianteId  Int      @map("estudiante_id")
  periodoId     Int      @map("periodo_id")
  estado        String   @default("activo") @db.VarChar(20)
  fechaRegistro DateTime @default(now()) @map("fecha_registro")
  qrToken       String   @unique @map("qr_token") @db.VarChar(64)  ← REMOVIDO
  ...
}
```

**DESPUÉS:**
```prisma
model Boleta {
  id            Int      @id @default(autoincrement())
  estudianteId  Int      @map("estudiante_id")
  periodoId     Int      @map("periodo_id")
  estado        String   @default("activo") @db.VarChar(20)
  fechaRegistro DateTime @default(now()) @map("fecha_registro")
  // qr_token removido - boleta.id es suficiente como identificador único
  ...
}
```

### 2. BoletasService (`src/modules/boletas/boletas.service.ts`)

#### Eliminado: Generación de qrToken
```typescript
// ANTES
import { v4 as uuidv4 } from 'uuid';

async create(createBoletaDto: CreateBoletaDto) {
  const qrToken = uuidv4();  // ← REMOVIDO
  
  const boleta = await this.prisma.boleta.create({
    data: {
      ...createBoletaDto,
      qrToken,  // ← REMOVIDO
    }
  });
}

// DESPUÉS
async create(createBoletaDto: CreateBoletaDto) {
  const boleta = await this.prisma.boleta.create({
    data: {
      ...createBoletaDto,
      // qrToken removido - no se genera
    }
  });
}
```

#### Eliminado: Método findByQrToken()
```typescript
// ANTES: Endpoint GET /boletas/:qrToken
async findByQrToken(qrToken: string) {
  const boleta = await this.prisma.boleta.findUnique({
    where: { qrToken }  // ← REMOVIDO completamente
  });
  ...
}

// DESPUÉS: Método eliminado por completo
// El sistema encriptado no necesita buscar por qrToken
```

#### Actualizado: findAllWithQr()
```typescript
// ANTES
return {
  id: b.id,
  qrToken: b.qrToken,  // ← REMOVIDO de respuesta
  qrCode,
  whatsappUrl,
  ...
};

// DESPUÉS
return {
  id: b.id,
  // qrToken removido
  qrCode,
  whatsappUrl,
  ...
};
```

### 3. BoletasController (`src/modules/boletas/boletas.controller.ts`)

**Eliminado: Endpoint GET /boletas/:qrToken**
```typescript
// ANTES
@Get(':qrToken')
findByQrToken(@Param('qrToken') qrToken: string) {
  return this.boletasService.findByQrToken(qrToken);
}

// DESPUÉS: Endpoint completamente eliminado
```

### 4. QrService (`src/modules/qr/qr.service.ts`)

**Eliminados: Métodos deprecated**
- `generateWhatsAppUrl(qrToken: string)` ❌
- `generateQrCodeBase64(qrToken: string)` ❌
- `generateQrCodeBuffer(qrToken: string)` ❌

**Solo quedan métodos con encriptación:**
- `generateWhatsAppUrlWithBoleta(boletaData)` ✅
- `generateQrCodeBase64WithBoleta(boletaData)` ✅
- `generateQrCodeBufferWithBoleta(boletaData)` ✅

## 🗄️ Migración de Base de Datos

### Ejecutar Migración SQL

```bash
# En PostgreSQL
psql -U postgres -d nombre_base_datos -f database/migrations/remove_qr_token.sql
```

O manualmente:
```sql
-- Eliminar constraint UNIQUE
ALTER TABLE boletas DROP CONSTRAINT IF EXISTS boletas_qr_token_key;

-- Eliminar columna
ALTER TABLE boletas DROP COLUMN IF EXISTS qr_token;
```

### Regenerar Prisma Client

Después de modificar el schema:
```bash
cd Backend_Ejemplo
npx prisma generate
npx prisma db push  # O crear migración formal
```

## 🔍 Por Qué Removimos qr_token

### Sistema Antiguo (con qr_token):
```
┌─────────────────┐
│ POST /boletas   │
└────────┬────────┘
         │
         ├─ Genera UUID → qrToken = "a1b2c3d4-..."
         ├─ Guarda en BD: boleta.qr_token
         ├─ QR Code: "https://wa.me/591XXX?text=CODE:a1b2c3d4-..."
         │
         └─ Bot recibe "CODE:a1b2c3d4-..."
            │
            └─ Consulta BD por qrToken
               └─ Obtiene info de boleta
```

### Sistema Nuevo (encriptado):
```
┌─────────────────┐
│ POST /boletas   │
└────────┬────────┘
         │
         ├─ Boleta ID = 61 (autoincrement BD)
         ├─ Encripta todo: {id, nombre, materias, ...}
         ├─ QR Code: "https://wa.me/591XXX?text=BOLETA:ur-A347..."
         │
         └─ Bot recibe "BOLETA:ur-A347..."
            │
            └─ Desencripta directamente
               └─ Obtiene TODO sin consultar BD
```

### Ventajas del Sistema Encriptado:

| Aspecto | Sistema Antiguo (qr_token) | Sistema Nuevo (encriptado) |
|---------|---------------------------|---------------------------|
| **Identificador** | UUID generado manualmente | boleta.id (autoincrement) |
| **Almacenamiento** | Campo extra en BD | No necesita campo extra |
| **Bot necesita BD?** | ✅ Sí (buscar por qrToken) | ❌ No (desencripta directo) |
| **Seguridad** | ⚠️ UUID visible | ✅ Datos encriptados |
| **Dependencias** | `uuid` package | Crypto nativo |
| **Complejidad** | 2 identificadores (id + qrToken) | 1 identificador (solo id) |

## 📦 Dependencias Afectadas

### Remover uuid (opcional):
```bash
npm uninstall uuid
npm uninstall --save-dev @types/uuid
```

**Nota:** Verificar que no se use en otros módulos antes de remover.

## ✅ Checklist de Verificación

Después de aplicar cambios:

- [ ] Ejecutar migración SQL en base de datos
- [ ] Regenerar Prisma client: `npx prisma generate`
- [ ] Aplicar cambios a BD: `npx prisma db push`
- [ ] Verificar que el código compile: `npm run build`
- [ ] Probar crear boleta: `POST /boletas`
- [ ] Verificar QR generado tenga formato: `BOLETA:...`
- [ ] Probar que BotWhatsapp pueda desencriptar
- [ ] Verificar que `GET /boletas/with-qr` funcione
- [ ] Confirmar que `GET /boletas/:qrToken` ya no exista (404)

## 🧪 Testing

### Crear Boleta y Verificar
```bash
curl -X POST http://localhost:3000/boletas \
  -H "Content-Type: application/json" \
  -d '{
    "estudianteId": 1,
    "periodoId": 1,
    "materiaGrupoIds": [1, 2, 3]
  }'
```

**Respuesta esperada:**
```json
{
  "id": "61",
  "Periodo": "1-2026",
  "Nombre": "Juan Pérez",
  "Nro_registro": "20261049",
  "Materias": ["INF412-SA", "ECO449-SA"],
  "qrCode": "data:image/png;base64,...",
  "whatsappUrl": "https://wa.me/591XXX?text=BOLETA:ur-A347..."
}
```

**Verificar que NO incluya:**
- ❌ `qrToken` en la respuesta
- ❌ `CODE:` en whatsappUrl
- ❌ UUID en ninguna parte

## 📚 Archivos Modificados

```
Backend_Ejemplo/
├── prisma/
│   └── schema.prisma                         ← qr_token removido
├── src/
│   └── modules/
│       ├── boletas/
│       │   ├── boletas.service.ts            ← sin uuid import, sin qrToken
│       │   └── boletas.controller.ts         ← endpoint :qrToken eliminado
│       └── qr/
│           └── qr.service.ts                 ← métodos deprecated eliminados
└── database/
    └── migrations/
        └── remove_qr_token.sql               ← Nueva migración
```

## 🎯 Resultado Final

El sistema ahora usa **exclusivamente** el sistema de **boletas encriptadas** sin necesidad de `qr_token`:

- ✅ Más simple (menos campos en BD)
- ✅ Más seguro (datos encriptados)
- ✅ Más eficiente (bot no consulta BD)
- ✅ Identificador único: `boleta.id`
- ✅ Sin dependencias extra (uuid)

---

**Fecha de migración:** 2026-02-10  
**Versión:** 2.0 (Sistema de encriptación completo)
