import { ConfigService } from '@nestjs/config';
export declare class QrService {
    private configService;
    private readonly whatsappNumber;
    constructor(configService: ConfigService);
    generateWhatsAppUrl(qrToken: string): string;
    generateQrCodeBase64(qrToken: string): Promise<string>;
    generateQrCodeBuffer(qrToken: string): Promise<Buffer>;
}
