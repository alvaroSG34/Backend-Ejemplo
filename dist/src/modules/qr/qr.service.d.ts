import { ConfigService } from '@nestjs/config';
import { BoletaData } from '../../utils/encryption';
export declare class QrService {
    private configService;
    private readonly whatsappNumber;
    private readonly encryptionKey;
    constructor(configService: ConfigService);
    generateWhatsAppUrlWithBoleta(boletaData: BoletaData): string;
    generateQrCodeBase64WithBoleta(boletaData: BoletaData): Promise<string>;
    generateQrCodeBufferWithBoleta(boletaData: BoletaData): Promise<Buffer>;
}
