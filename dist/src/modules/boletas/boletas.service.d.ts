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
        id: number;
        estado: string;
        fechaRegistro: Date;
        qrToken: string;
        whatsappUrl: string;
        qrCode: string;
        estudiante: {
            nombre: string;
            id: number;
            registro: string;
            telefono: string | null;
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
            grupo: string;
            horario: string | null;
        }[];
    }>;
    findAll(): Promise<({
        periodo: {
            nombre: string;
        };
        estudiante: {
            nombre: string;
            registro: string;
        };
        _count: {
            boletasGrupos: number;
        };
    } & {
        creadoEn: Date;
        id: number;
        actualizadoEn: Date;
        estado: string;
        fechaRegistro: Date;
        qrToken: string;
        estudianteId: number;
        periodoId: number;
    })[]>;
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
            grupo: string;
            horario: string | null;
        }[];
    }[]>;
}
