/**
 * Script de prueba para el nuevo sistema de QR con boletas encriptadas
 * Simula la generación de un QR code sin necesidad de base de datos
 * 
 * Uso:
 * 1. Asegúrate de tener ENCRYPTION_KEY en .env
 * 2. cd d:\Backend_Ejemplo
 * 3. node scripts/test-encrypted-qr.js
 */

const crypto = require('crypto');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
const WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER || '59171234567';

/**
 * Encripta un objeto de boleta usando AES-256-GCM
 */
function encryptBoleta(boletaData, encryptionKey) {
  if (!encryptionKey) {
    throw new Error('ENCRYPTION_KEY no está configurado');
  }

  const key = Buffer.from(encryptionKey, 'hex');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  
  const jsonData = JSON.stringify(boletaData);
  let encrypted = cipher.update(jsonData, 'utf8', 'base64url');
  encrypted += cipher.final('base64url');
  
  const authTag = cipher.getAuthTag();
  const ivBase64 = iv.toString('base64url');
  const authTagBase64 = authTag.toString('base64url');
  
  return `${ivBase64}.${encrypted}.${authTagBase64}`;
}

console.log('🧪 Test de Generación de QR con Boleta Encriptada\n');

if (!ENCRYPTION_KEY) {
  console.error('❌ Error: ENCRYPTION_KEY no está configurado en .env');
  console.log('\nGenera una llave con:');
  console.log('  node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
  process.exit(1);
}

console.log('✅ ENCRYPTION_KEY configurado');
console.log('📱 WhatsApp Number:', WHATSAPP_NUMBER);
console.log('');

// Boleta de prueba
const boletaPrueba = {
  id: '456',
  Periodo: '1-2026',
  Nombre: 'Juan Pérez López',
  Nro_registro: '201812345',
  Materias: [
    'INF412-5A',
    'INF110-3B',
    'MAT101-2A'
  ]
};

console.log('📋 Boleta de prueba:');
console.log(JSON.stringify(boletaPrueba, null, 2));
console.log('');

async function runTest() {
  try {
    // Step 1: Encriptar boleta
    console.log('🔐 Paso 1: Encriptando boleta...');
    const encrypted = encryptBoleta(boletaPrueba, ENCRYPTION_KEY);
    console.log('   Longitud del encrypted:', encrypted.length, 'caracteres');
    console.log('   Primeros 50 chars:', encrypted.substring(0, 50) + '...');
    console.log('');

    // Step 2: Construir mensaje de WhatsApp
    console.log('💬 Paso 2: Construyendo mensaje de WhatsApp...');
    const whatsappMessage = `BOLETA:${encrypted}`;
    console.log('   Mensaje completo (longitud):', whatsappMessage.length);
    console.log('   Mensaje:', whatsappMessage.substring(0, 70) + '...');
    console.log('');

    // Step 3: Generar URL de WhatsApp
    console.log('🔗 Paso 3: Generando URL de WhatsApp...');
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;
    console.log('   URL (longitud):', whatsappUrl.length);
    console.log('   URL completa:');
    console.log('   ', whatsappUrl);
    console.log('');

    // Step 4: Generar QR code
    console.log('📱 Paso 4: Generando código QR...');
    
    // QR como data URL (base64)
    const qrDataUrl = await QRCode.toDataURL(whatsappUrl, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      width: 300,
      margin: 2,
    });

    // QR como buffer para archivo
    const qrBuffer = await QRCode.toBuffer(whatsappUrl, {
      errorCorrectionLevel: 'M',
      type: 'png',
      width: 300,
      margin: 2,
    });

    console.log('   ✅ QR code generado exitosamente');
    console.log('   Data URL (longitud):', qrDataUrl.length);
    console.log('   Buffer size:', qrBuffer.length, 'bytes');
    console.log('');

    // Guardar QR como archivo
    const qrFilePath = path.join(__dirname, '../test-qr-encrypted.png');
    fs.writeFileSync(qrFilePath, qrBuffer);
    console.log('   💾 QR guardado en:', qrFilePath);
    console.log('');

    // Step 5: Mostrar QR en terminal (ASCII art)
    console.log('📊 Paso 5: QR code en terminal (escanea esto):');
    console.log('');
    const qrTerminal = await QRCode.toString(whatsappUrl, {
      type: 'terminal',
      small: true
    });
    console.log(qrTerminal);
    console.log('');

    // Resumen
    console.log('✅ ¡ÉXITO! Sistema de QR con boletas encriptadas funcionando');
    console.log('');
    console.log('📝 Próximos pasos:');
    console.log('1. Escanea el QR code generado con tu celular');
    console.log('2. Se abrirá WhatsApp con el mensaje pre-cargado');
    console.log('3. Envía el mensaje al bot');
    console.log('4. El bot desencriptará y procesará la boleta automáticamente');
    console.log('');
    console.log('🔍 Para debug:');
    console.log('   - Ver QR guardado:', qrFilePath);
    console.log('   - Mensaje a enviar:', whatsappMessage.substring(0, 80) + '...');

  } catch (error) {
    console.error('❌ Error durante el test:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

runTest();
