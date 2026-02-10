import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as QRCode from 'qrcode';
import { encryptBoleta, BoletaData } from '../../utils/encryption';

@Injectable()
export class QrService {
  private readonly whatsappNumber: string;
  private readonly encryptionKey: string | undefined;

  constructor(private configService: ConfigService) {
    this.whatsappNumber = this.configService.get<string>(
      'WHATSAPP_NUMBER',
      '59178123456',
    );
    this.encryptionKey = this.configService.get<string>('ENCRYPTION_KEY');
    
    if (!this.encryptionKey) {
      console.warn('⚠️ ENCRYPTION_KEY not configured. QR generation will fail.');
    }
  }

  /**
   * Genera la URL de WhatsApp con boleta encriptada
   * Formato: https://wa.me/591XXXXXXXX?text=BOLETA:{encrypted}
   */
  generateWhatsAppUrlWithBoleta(boletaData: BoletaData): string {
    if (!this.encryptionKey) {
      throw new Error('ENCRYPTION_KEY not configured');
    }

    // Encriptar boleta
    const encryptedBoleta = encryptBoleta(boletaData, this.encryptionKey);
    
    // Crear mensaje con prefijo BOLETA:
    const message = `BOLETA:${encryptedBoleta}`;
    
    // Generar URL de WhatsApp
    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  /**
   * Genera el código QR como imagen base64 (PNG) con boleta encriptada
   */
  async generateQrCodeBase64WithBoleta(boletaData: BoletaData): Promise<string> {
    const whatsappUrl = this.generateWhatsAppUrlWithBoleta(boletaData);
    const qrCodeDataUrl = await QRCode.toDataURL(whatsappUrl, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      width: 300,
      margin: 2,
    });
    return qrCodeDataUrl;
  }

  /**
   * Genera el código QR como buffer PNG con boleta encriptada
   */
  async generateQrCodeBufferWithBoleta(boletaData: BoletaData): Promise<Buffer> {
    const whatsappUrl = this.generateWhatsAppUrlWithBoleta(boletaData);
    const qrCodeBuffer = await QRCode.toBuffer(whatsappUrl, {
      errorCorrectionLevel: 'M',
      type: 'png',
      width: 300,
      margin: 2,
    });
    return qrCodeBuffer;
  }
}
