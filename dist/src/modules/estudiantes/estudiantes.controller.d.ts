import { EstudiantesService } from './estudiantes.service';
export declare class EstudiantesController {
    private readonly estudiantesService;
    constructor(estudiantesService: EstudiantesService);
    findAll(): Promise<({
        _count: {
            boletas: number;
        };
    } & {
        nombre: string;
        creadoEn: Date;
        id: number;
        registro: string;
        telefono: string | null;
        actualizadoEn: Date;
    })[]>;
    findByRegistro(registro: string): Promise<{
        boletas: ({
            periodo: {
                nombre: string;
                fechaDesde: Date;
                fechaHasta: Date;
                creadoEn: Date;
                id: number;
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
        })[];
    } & {
        nombre: string;
        creadoEn: Date;
        id: number;
        registro: string;
        telefono: string | null;
        actualizadoEn: Date;
    }>;
    findUltimaBoleta(registro: string): Promise<{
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
}
