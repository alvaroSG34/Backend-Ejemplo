# 🎯 Flujo Completo: QR Code → WhatsApp Bot

## ¿Qué pasará cuando entres a public/index.html y escanees un QR?

### ✅ Sistema NUEVO (Después de la actualización)

```
┌─────────────────────────────────────────────────────────────┐
│ PASO 1: Abrir Backend_Ejemplo en Navegador                 │
└─────────────────────────────────────────────────────────────┘
  URL: http://localhost:3000/index.html
  Acción: Click en "Listar boletas"

┌─────────────────────────────────────────────────────────────┐
│ PASO 2: Backend Genera QR con Boleta Encriptada            │
└─────────────────────────────────────────────────────────────┘
  Backend construye objeto:
  {
    "id": "456",
    "Periodo": "1-2026",
    "Nombre": "Juan Pérez",
    "Nro_registro": "201812345",
    "Materias": ["INF412-5A", "INF110-3B"]
  }
  
  ↓ Encripta con AES-256-GCM
  
  "dGVzdF9lbmNyeXB0ZWRfZGF0YV9..."
  
  ↓ Genera URL de WhatsApp
  
  https://wa.me/59171234567?text=BOLETA:dGVzdF9lbmNy...
  
  ↓ Genera QR code
  
  [QR CODE IMAGE]

┌─────────────────────────────────────────────────────────────┐
│ PASO 3: Usuario Escanea QR con su Celular                  │
└─────────────────────────────────────────────────────────────┘
  📱 El celular detecta el QR
  
  ↓ Abre automáticamente WhatsApp
  
  WhatsApp se abre con mensaje PRE-CARGADO:
  "BOLETA:dGVzdF9lbmNyeXB0ZWRfZGF0YV9iYXNlNjR..."
  
  ℹ️ El usuario solo necesita presionar ENVIAR

┌─────────────────────────────────────────────────────────────┐
│ PASO 4: Mensaje llega al BotWhatsapp                       │
└─────────────────────────────────────────────────────────────┘
  Bot recibe: "BOLETA:dGVzdF9lbmNy..."
  
  ↓ Detecta prefijo "BOLETA:"
  
  ✅ Extrae parte encriptada
  
  ↓ Desencripta con misma llave
  
  Obtiene objeto completo:
  {
    "id": "456",
    "Periodo": "1-2026",
    "Nombre": "Juan Pérez",
    "Nro_registro": "201812345",
    "Materias": ["INF412-5A", "INF110-3B"]
  }

┌─────────────────────────────────────────────────────────────┐
│ PASO 5: Bot Valida y Confirma                              │
└─────────────────────────────────────────────────────────────┘
  Bot responde:
  
  📋 Tu inscripción fue procesada
  
  Estudiante: Juan Pérez
  Registro: 201812345
  Periodo: 1-2026
  Materias: 2
  
  Por favor agrega este número a tus contactos.
  
  💬 Responde "CONFIRMAR" o "LISTO" para continuar

┌─────────────────────────────────────────────────────────────┐
│ PASO 6: Usuario Confirma                                   │
└─────────────────────────────────────────────────────────────┘
  Usuario escribe: "confirmar"
  
  ↓ Bot procesa
  
  Bot agrega al usuario a los grupos:
  - INF412-5A
  - INF110-3B
  
  ✅ ¡Proceso completado!
```

---

## 🔧 Configuración Requerida

### 1. Backend_Ejemplo (.env)
```env
ENCRYPTION_KEY=tu_llave_de_64_caracteres_hex
WHATSAPP_NUMBER=59171234567
```

### 2. BotWhatsapp (.env)
```env
ENCRYPTION_KEY=tu_llave_de_64_caracteres_hex  # ⚠️ DEBE SER IDÉNTICA
```

---

## 🧪 Probar el Sistema

### Opción 1: Con Backend Real
```powershell
# Terminal 1: Iniciar Backend_Ejemplo
cd d:\Backend_Ejemplo
npm run start:dev

# Terminal 2: Iniciar BotWhatsapp
cd d:\BotWhatsapp
npm start

# Navegador: Abrir
http://localhost:3000/index.html
```

### Opción 2: Test Rápido (Sin Base de Datos)
```powershell
# En Backend_Ejemplo
cd d:\Backend_Ejemplo
npx ts-node scripts/test-encrypted-qr.ts
```

Esto genera un QR code listo para escanear en: `test-qr-encrypted.png`

---

## ⚠️ Importante

### División de Responsabilidades

**Backend_Ejemplo:**
- Encripta la boleta completa
- Genera QR code con URL de WhatsApp
- **NO** almacena datos encriptados en DB (solo `qrToken` legacy)

**BotWhatsapp:**
- Desencripta boletas desde mensajes
- Valida estructura y duplicados
- Agrega usuarios a grupos

### Seguridad

- **Llave compartida:** Ambos proyectos usan `ENCRYPTION_KEY`
- **Validación automática:** AES-GCM rechaza datos corruptos
- **Sin estado:** No se requiere DB lookup para validar

---

## 🐛 Solución de Problemas

### "El bot no responde"
✅ Verifica que ambos proyectos tengan la misma `ENCRYPTION_KEY`
✅ Verifica que el bot detecte "BOLETA:" (ver logs)

### "Error al desencriptar"
✅ La llave debe ser exactamente 64 caracteres hexadecimales
✅ Sin espacios, sin newlines

### "El QR no abre WhatsApp"
✅ Verifica `WHATSAPP_NUMBER` en Backend_Ejemplo
✅ Formato: `59171234567` (sin +, sin espacios, sin guiones)

---

## 📊 Comparación: Antes vs Después

| Aspecto | Sistema Antiguo (DTIC) | Sistema Nuevo (Encriptado) |
|---------|------------------------|----------------------------|
| **Mensaje** | `CODE: abc-123` | `BOLETA:dGVzdF9lbmNy...` |
| **Tamaño** | ~20 caracteres | ~300-500 caracteres |
| **Validación** | HTTP call a DTIC | Desencriptación local |
| **Latencia** | 100-500ms (red) | <5ms (CPU) |
| **Dependencias** | DTIC API externo | Solo llave compartida |
| **Datos almacenados** | Token en DB | Nada (stateless) |
| **Seguridad** | Token puede reutilizarse | Encriptación autenticada |

---

**Conclusión:** El nuevo sistema es más rápido, más seguro, y no depende de servicios externos.
