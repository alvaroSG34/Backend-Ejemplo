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
const uuid_1 = require("uuid");
let BoletasService = class BoletasService {
    prisma;
    qrService;
    constructor(prisma, qrService) {
        this.prisma = prisma;
        this.qrService = qrService;
    }
    async create(createBoletaDto) {
        const { estudianteId, periodoId, materiaGrupoIds, estado } = createBoletaDto;
        const qrToken = (0, uuid_1.v4)();
        const boleta = await this.prisma.boleta.create({
            data: {
                estudianteId,
                periodoId,
                estado: estado || 'activo',
                qrToken,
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
        const qrCodeBase64 = await this.qrService.generateQrCodeBase64(qrToken);
        const whatsappUrl = this.qrService.generateWhatsAppUrl(qrToken);
        return {
            ...boleta,
            qrCode: qrCodeBase64,
            whatsappUrl,
        };
    }
    async findByQrToken(qrToken) {
        const boleta = await this.prisma.boleta.findUnique({
            where: { qrToken },
            include: {
                estudiante: {
                    select: {
                        id: true,
                        nombre: true,
                        registro: true,
                        telefono: true,
                    },
                },
                periodo: {
                    select: {
                        id: true,
                        nombre: true,
                        fechaDesde: true,
                        fechaHasta: true,
                    },
                },
                boletasGrupos: {
                    include: {
                        materiaGrupo: {
                            include: {
                                materia: {
                                    select: {
                                        id: true,
                                        nombre: true,
                                        nivel: true,
                                        codigo: true,
                                    },
                                },
                                grupo: {
                                    select: {
                                        id: true,
                                        sigla: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        if (!boleta) {
            throw new common_1.NotFoundException(`No se encontró boleta con el código QR: ${qrToken}`);
        }
        return {
            Periodo: boleta.periodo?.nombre || null,
            Nombre: boleta.estudiante?.nombre || null,
            Nro_registro: boleta.estudiante?.registro || null,
            Materias: boleta.boletasGrupos.map((bg) => {
                const codigo = bg.materiaGrupo.materia.codigo || bg.materiaGrupo.materia.nombre;
                const grupo = bg.materiaGrupo.grupo.sigla;
                return `${codigo}-${grupo}`;
            }),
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
                periodo: { select: { id: true, nombre: true, fechaDesde: true, fechaHasta: true } },
                boletasGrupos: {
                    include: {
                        materiaGrupo: {
                            include: { materia: true, grupo: true },
                        },
                    },
                },
            },
            orderBy: { fechaRegistro: 'desc' },
        });
        const results = await Promise.all(boletas.map(async (b) => {
            const qrCode = await this.qrService.generateQrCodeBase64(b.qrToken);
            const whatsappUrl = this.qrService.generateWhatsAppUrl(b.qrToken);
            return {
                id: b.id,
                estado: b.estado,
                fechaRegistro: b.fechaRegistro,
                qrToken: b.qrToken,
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