import * as crypto from 'crypto';

/**
 * Módulo de encriptación/desencriptación de boletas
 * Usa AES-256-GCM para encriptación autenticada
 * Compartido con BotWhatsapp (misma llave ENCRYPTION_KEY)
 */

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // 96 bits recomendado para GCM
const AUTH_TAG_LENGTH = 16; // 128 bits
const KEY_LENGTH = 32; // 256 bits

/**
 * Interface para estructura de boleta
 */
export interface BoletaData {
  id: string;
  Periodo: string;
  Nombre: string;
  Nro_registro: string;
  Materias: string[];
}

/**
 * Convierte hex string a Buffer (para ENCRYPTION_KEY)
 */
function hexToBuffer(hex: string): Buffer {
  if (!hex || typeof hex !== 'string') {
    throw new Error('Invalid hex string');
  }
  // Remover espacios y caracteres no-hex
  const cleanHex = hex.replace(/[^0-9a-fA-F]/g, '');
  if (cleanHex.length !== 64) {
    throw new Error(
      `Encryption key must be 64 hex characters (32 bytes), got ${cleanHex.length}`,
    );
  }
  return Buffer.from(cleanHex, 'hex');
}

/**
 * Encripta una boleta para enviar por WhatsApp
 * @param boletaObj - Objeto con estructura: {id, Periodo, Nombre, Nro_registro, Materias}
 * @param keyHex - Llave de encriptación en hexadecimal (64 chars)
 * @returns String encriptado en formato base64url (URL-safe)
 */
export function encryptBoleta(
  boletaObj: BoletaData,
  keyHex: string,
): string {
  try {
    if (!boletaObj || typeof boletaObj !== 'object') {
      throw new Error('Invalid boleta object');
    }

    if (!keyHex) {
      throw new Error('ENCRYPTION_KEY not configured');
    }

    // Validar estructura básica
    if (
      !boletaObj.id ||
      !boletaObj.Nro_registro ||
      !Array.isArray(boletaObj.Materias)
    ) {
      throw new Error(
        'Boleta object missing required fields (id, Nro_registro, Materias)',
      );
    }

    // Convertir key de hex a buffer
    const key = hexToBuffer(keyHex);

    // Serializar objeto a JSON
    const jsonStr = JSON.stringify(boletaObj);
    const plaintext = Buffer.from(jsonStr, 'utf8');

    // Generar IV aleatorio
    const iv = crypto.randomBytes(IV_LENGTH);

    // Encriptar
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    let ciphertext = cipher.update(plaintext);
    ciphertext = Buffer.concat([ciphertext, cipher.final()]);

    // Obtener authentication tag
    const authTag = cipher.getAuthTag();

    // Combinar: IV + authTag + ciphertext
    const combined = Buffer.concat([iv, authTag, ciphertext]);

    // Convertir a base64url (URL-safe)
    const base64 = combined.toString('base64');
    const base64url = base64
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    console.log('Boleta encrypted successfully', {
      boletaId: boletaObj.id,
      encryptedLength: base64url.length,
    });

    return base64url;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Failed to encrypt boleta', { error: errorMessage });
    throw error;
  }
}

/**
 * Desencripta una boleta recibida por WhatsApp
 * @param encryptedData - String encriptado (formato: base64url)
 * @param keyHex - Llave de encriptación en hexadecimal (64 chars)
 * @returns Objeto boleta desencriptado o null si falla
 */
export function decryptBoleta(
  encryptedData: string,
  keyHex: string,
): BoletaData | null {
  try {
    if (!encryptedData || typeof encryptedData !== 'string') {
      console.error('Invalid encrypted data for decryption', {
        type: typeof encryptedData,
      });
      return null;
    }

    if (!keyHex) {
      console.error('ENCRYPTION_KEY not configured');
      return null;
    }

    // Convertir key de hex a buffer
    const key = hexToBuffer(keyHex);

    // Decodificar desde base64url a base64 estándar
    let base64 = encryptedData.replace(/-/g, '+').replace(/_/g, '/');

    // Agregar padding si es necesario
    while (base64.length % 4) {
      base64 += '=';
    }

    // Decodificar base64 a buffer
    const buffer = Buffer.from(base64, 'base64');

    // Extraer componentes: IV (12 bytes) + authTag (16 bytes) + ciphertext (resto)
    if (buffer.length < IV_LENGTH + AUTH_TAG_LENGTH) {
      console.error('Encrypted data too short', { length: buffer.length });
      return null;
    }

    const iv = buffer.subarray(0, IV_LENGTH);
    const authTag = buffer.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
    const ciphertext = buffer.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

    // Desencriptar
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(ciphertext);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    // Parsear JSON
    const jsonStr = decrypted.toString('utf8');
    const boleta = JSON.parse(jsonStr) as BoletaData;

    // Validar estructura básica
    if (!boleta.id || !boleta.Nro_registro || !Array.isArray(boleta.Materias)) {
      console.error('Invalid boleta structure after decryption', {
        hasId: !!boleta.id,
        hasRegistro: !!boleta.Nro_registro,
        hasMaterias: Array.isArray(boleta.Materias),
      });
      return null;
    }

    console.log('Boleta decrypted successfully', {
      boletaId: boleta.id,
      registro: boleta.Nro_registro,
      materiasCount: boleta.Materias.length,
    });

    return boleta;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Failed to decrypt boleta', {
      error: errorMessage,
      dataLength: encryptedData?.length,
    });
    return null;
  }
}
