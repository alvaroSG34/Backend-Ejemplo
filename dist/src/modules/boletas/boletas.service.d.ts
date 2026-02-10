import { PrismaService } from '../../prisma/prisma.service';
import { QrService } from '../qr/qr.service';
import { CreateBoletaDto } from './dto';
export declare class BoletasService {
    private prisma;
    private qrService;
    constructor(prisma: PrismaService, qrService: QrService);
    create(createBoletaDto: CreateBoletaDto): Promise<{
        qrCode: string;
        whatsappUrl: string;
        estado: string;
        id: string;
        Periodo: string;
        Nombre: string;
        Nro_registro: string;
        Materias: string[];
    }>;
    findAll(): Promise<{
        Periodo: string | null;
        Nombre: string | null;
        Nro_registro: string | null;
        Materias: string[];
    }[]>;
    findAllWithQr(): Promise<{
        id: number;
        estado: string;
        fechaRegistro: Date;
        qrCode: string;
        whatsappUrl: string;
        estudiante: {
            nombre: string;
            id: number;
            registro: string;
        };
        periodo: {
            nombre: string;
            id: number;
        };
        materias: {
            id: number;
            materia: string;
            nivel: number;
            codigo: string | null;
            grupo: string;
            horario: string | null;
        }[];
    }[]>;
}
