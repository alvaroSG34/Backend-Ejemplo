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
        periodo: {
            nombre: string;
            fechaDesde: Date;
            fechaHasta: Date;
            creadoEn: Date;
            id: number;
        };
        boletasGrupos: ({
            materiaGrupo: {
                grupo: {
                    creadoEn: Date;
                    id: number;
                    sigla: string;
                };
                materia: {
                    nombre: string;
                    creadoEn: Date;
                    id: number;
                    codigo: string | null;
                    nivel: number;
                };
            } & {
                creadoEn: Date;
                id: number;
                horario: string | null;
                materiaId: number;
                grupoId: number;
            };
        } & {
            creadoEn: Date;
            materiaGrupoId: number;
            boletaId: number;
        })[];
        estudiante: {
            nombre: string;
            creadoEn: Date;
            id: number;
            registro: string;
            telefono: string | null;
            actualizadoEn: Date;
        };
        creadoEn: Date;
        id: number;
        actualizadoEn: Date;
        estado: string;
        fechaRegistro: Date;
        qrToken: string;
        estudianteId: number;
        periodoId: number;
    }>;
    findByQrToken(qrToken: string): Promise<{
        Periodo: string | null;
        Nombre: string | null;
        Nro_registro: string | null;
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
        qrToken: string;
        qrCode: string;
        whatsappUrl: string;
        estudiante: {
            nombre: string;
            id: number;
            registro: string;
        };
        periodo: {
            nombre: string;
            fechaDesde: Date;
            fechaHasta: Date;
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
