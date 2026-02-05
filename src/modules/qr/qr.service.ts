import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as QRCode from 'qrcode';

@Injectable()
export class QrService {
  private readonly whatsappNumber: string;

  constructor(private configService: ConfigService) {
    this.whatsappNumber = this.configService.get<string>(
      'WHATSAPP_NUMBER',
      '59178123456',
    );
  }

  /**
   * Genera la URL de WhatsApp con el mensaje pre-cargado
   * Formato: https://wa.me/591XXXXXXXX?text=CODE:%20{qrToken}
   */
  generateWhatsAppUrl(qrToken: string): string {
    const message = encodeURIComponent(`CODE: ${qrToken}`);
    return `https://wa.me/${this.whatsappNumber}?text=${message}`;
  }

  /**
   * Genera el código QR como imagen base64 (PNG)
   */
  async generateQrCodeBase64(qrToken: string): Promise<string> {
    const whatsappUrl = this.generateWhatsAppUrl(qrToken);
    const qrCodeDataUrl = await QRCode.toDataURL(whatsappUrl, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      width: 300,
      margin: 2,
    });
    return qrCodeDataUrl;
  }

  /**
   * Genera el código QR como buffer PNG
   */
  async generateQrCodeBuffer(qrToken: string): Promise<Buffer> {
    const whatsappUrl = this.generateWhatsAppUrl(qrToken);
    const qrCodeBuffer = await QRCode.toBuffer(whatsappUrl, {
      errorCorrectionLevel: 'M',
      type: 'png',
      width: 300,
      margin: 2,
    });
    return qrCodeBuffer;
  }
}
