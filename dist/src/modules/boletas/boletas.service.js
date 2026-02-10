"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BoletasService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const qr_service_1 = require("../qr/qr.service");
let BoletasService = class BoletasService {
    prisma;
    qrService;
    constructor(prisma, qrService) {
        this.prisma = prisma;
        this.qrService = qrService;
    }
    async create(createBoletaDto) {
        const { estudianteId, periodoId, materiaGrupoIds, estado } = createBoletaDto;
        const boleta = await this.prisma.boleta.create({
            data: {
                estudianteId,
                periodoId,
                estado: estado || 'activo',
                boletasGrupos: {
                    create: materiaGrupoIds.map((materiaGrupoId) => ({
                        materiaGrupoId,
                    })),
                },
            },
            include: {
                estudiante: true,
                periodo: true,
                boletasGrupos: {
                    include: {
                        materiaGrupo: {
                            include: {
                                materia: true,
                                grupo: true,
                            },
                        },
                    },
                },
            },
        });
        const boletaData = {
            id: boleta.id.toString(),
            Periodo: boleta.periodo?.nombre || 'N/A',
            Nombre: boleta.estudiante?.nombre || 'ESTUDIANTE',
            Nro_registro: boleta.estudiante?.registro || '',
            Materias: boleta.boletasGrupos.map((bg) => {
                const codigo = bg.materiaGrupo.materia.codigo || bg.materiaGrupo.materia.nombre;
                const grupo = bg.materiaGrupo.grupo.sigla;
                return `${codigo}-${grupo}`;
            }),
        };
        const qrCode = await this.qrService.generateQrCodeBase64WithBoleta(boletaData);
        const whatsappUrl = this.qrService.generateWhatsAppUrlWithBoleta(boletaData);
        return {
            ...boletaData,
            qrCode,
            whatsappUrl,
            estado: boleta.estado
        };
    }
    async findAll() {
        const boletas = await this.prisma.boleta.findMany({
            include: {
                estudiante: {
                    select: {
                        nombre: true,
                        registro: true,
                    },
                },
                periodo: {
                    select: {
                        nombre: true,
                    },
                },
                boletasGrupos: {
                    include: {
                        materiaGrupo: {
                            include: {
                                materia: {
                                    select: { nombre: true, codigo: true },
                                },
                                grupo: { select: { sigla: true } },
                            },
                        },
                    },
                },
            },
            orderBy: {
                fechaRegistro: 'desc',
            },
        });
        return boletas.map((b) => ({
            Periodo: b.periodo?.nombre || null,
            Nombre: b.estudiante?.nombre || null,
            Nro_registro: b.estudiante?.registro || null,
            Materias: b.boletasGrupos.map((bg) => {
                const codigo = bg.materiaGrupo.materia.codigo || bg.materiaGrupo.materia.nombre;
                const grupo = bg.materiaGrupo.grupo.sigla;
                return `${codigo}-${grupo}`;
            }),
        }));
    }
    async findAllWithQr() {
        const boletas = await this.prisma.boleta.findMany({
            include: {
                estudiante: {
                    select: { id: true, nombre: true, registro: true },
                },
                periodo: {
                    select: { id: true, nombre: true },
                },
                boletasGrupos: {
                    include: {
                        materiaGrupo: {
                            include: {
                                materia: { select: { nombre: true, codigo: true, nivel: true } },
                                grupo: { select: { sigla: true } },
                            },
                        },
                    },
                },
            },
            orderBy: {
                fechaRegistro: 'desc',
            },
        });
        const results = await Promise.all(boletas.map(async (b) => {
            const boletaData = {
                id: b.id.toString(),
                Periodo: b.periodo?.nombre || 'N/A',
                Nombre: b.estudiante?.nombre || 'ESTUDIANTE',
                Nro_registro: b.estudiante?.registro || '',
                Materias: b.boletasGrupos.map((bg) => {
                    const codigo = bg.materiaGrupo.materia.codigo || bg.materiaGrupo.materia.nombre;
                    const grupo = bg.materiaGrupo.grupo.sigla;
                    return `${codigo}-${grupo}`;
                }),
            };
            const qrCode = await this.qrService.generateQrCodeBase64WithBoleta(boletaData);
            const whatsappUrl = this.qrService.generateWhatsAppUrlWithBoleta(boletaData);
            return {
                id: b.id,
                estado: b.estado,
                fechaRegistro: b.fechaRegistro,
                qrCode,
                whatsappUrl,
                estudiante: b.estudiante,
                periodo: b.periodo,
                materias: b.boletasGrupos.map((bg) => ({
                    id: bg.materiaGrupo.id,
                    materia: bg.materiaGrupo.materia.nombre,
                    nivel: bg.materiaGrupo.materia.nivel,
                    codigo: bg.materiaGrupo.materia.codigo || null,
                    grupo: bg.materiaGrupo.grupo.sigla,
                    horario: bg.materiaGrupo.horario,
                })),
            };
        }));
        return results;
    }
};
exports.BoletasService = BoletasService;
exports.BoletasService = BoletasService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        qr_service_1.QrService])
], BoletasService);
//# sourceMappingURL=boletas.service.js.map