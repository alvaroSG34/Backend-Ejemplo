"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.encryptBoleta = encryptBoleta;
exports.decryptBoleta = decryptBoleta;
const crypto = __importStar(require("crypto"));
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const KEY_LENGTH = 32;
function hexToBuffer(hex) {
    if (!hex || typeof hex !== 'string') {
        throw new Error('Invalid hex string');
    }
    const cleanHex = hex.replace(/[^0-9a-fA-F]/g, '');
    if (cleanHex.length !== 64) {
        throw new Error(`Encryption key must be 64 hex characters (32 bytes), got ${cleanHex.length}`);
    }
    return Buffer.from(cleanHex, 'hex');
}
function encryptBoleta(boletaObj, keyHex) {
    try {
        if (!boletaObj || typeof boletaObj !== 'object') {
            throw new Error('Invalid boleta object');
        }
        if (!keyHex) {
            throw new Error('ENCRYPTION_KEY not configured');
        }
        if (!boletaObj.id ||
            !boletaObj.Nro_registro ||
            !Array.isArray(boletaObj.Materias)) {
            throw new Error('Boleta object missing required fields (id, Nro_registro, Materias)');
        }
        const key = hexToBuffer(keyHex);
        const jsonStr = JSON.stringify(boletaObj);
        const plaintext = Buffer.from(jsonStr, 'utf8');
        const iv = crypto.randomBytes(IV_LENGTH);
        const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
        let ciphertext = cipher.update(plaintext);
        ciphertext = Buffer.concat([ciphertext, cipher.final()]);
        const authTag = cipher.getAuthTag();
        const combined = Buffer.concat([iv, authTag, ciphertext]);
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
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error('Failed to encrypt boleta', { error: errorMessage });
        throw error;
    }
}
function decryptBoleta(encryptedData, keyHex) {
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
        const key = hexToBuffer(keyHex);
        let base64 = encryptedData.replace(/-/g, '+').replace(/_/g, '/');
        while (base64.length % 4) {
            base64 += '=';
        }
        const buffer = Buffer.from(base64, 'base64');
        if (buffer.length < IV_LENGTH + AUTH_TAG_LENGTH) {
            console.error('Encrypted data too short', { length: buffer.length });
            return null;
        }
        const iv = buffer.subarray(0, IV_LENGTH);
        const authTag = buffer.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
        const ciphertext = buffer.subarray(IV_LENGTH + AUTH_TAG_LENGTH);
        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(authTag);
        let decrypted = decipher.update(ciphertext);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        const jsonStr = decrypted.toString('utf8');
        const boleta = JSON.parse(jsonStr);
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
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error('Failed to decrypt boleta', {
            error: errorMessage,
            dataLength: encryptedData?.length,
        });
        return null;
    }
}
//# sourceMappingURL=encryption.js.map