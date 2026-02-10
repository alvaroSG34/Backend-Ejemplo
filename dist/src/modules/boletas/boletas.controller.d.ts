import { BoletasService } from './boletas.service';
import { CreateBoletaDto } from './dto';
export declare class BoletasController {
    private readonly boletasService;
    constructor(boletasService: BoletasService);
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
