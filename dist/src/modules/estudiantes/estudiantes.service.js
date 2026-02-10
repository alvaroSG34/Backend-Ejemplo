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
exports.EstudiantesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const qr_service_1 = require("../qr/qr.service");
let EstudiantesService = class EstudiantesService {
    prisma;
    qrService;
    constructor(prisma, qrService) {
        this.prisma = prisma;
        this.qrService = qrService;
    }
    async findAll() {
        return this.prisma.estudiante.findMany({
            include: {
                _count: {
                    select: {
                        boletas: true,
                    },
                },
            },
            orderBy: {
                nombre: 'asc',
            },
        });
    }
    async findByRegistro(registro) {
        const estudiante = await this.prisma.estudiante.findUnique({
            where: { registro },
            include: {
                boletas: {
                    include: {
                        periodo: true,
                    },
                    orderBy: {
                        periodo: {
                            fechaHasta: 'desc',
                        },
                    },
                },
            },
        });
        if (!estudiante) {
            throw new common_1.NotFoundException(`No se encontró estudiante con registro: ${registro}`);
        }
        return estudiante;
    }
    async findUltimaBoleta(registro) {
        const estudiante = await this.prisma.estudiante.findUnique({
            where: { registro },
        });
        if (!estudiante) {
            throw new common_1.NotFoundException(`No se encontró estudiante con registro: ${registro}`);
        }
        const boleta = await this.prisma.boleta.findFirst({
            where: {
                estudianteId: estudiante.id,
            },
            orderBy: {
                periodo: {
                    fechaHasta: 'desc',
                },
            },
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
            throw new common_1.NotFoundException(`El estudiante ${registro} no tiene boletas registradas`);
        }
        const boletaData = {
            id: boleta.id.toString(),
            Periodo: boleta.periodo?.nombre || 'N/A',
            Nombre: boleta.estudiante?.nombre || 'ESTUDIANTE',
            Nro_registro: boleta.estudiante?.registro || '',
            Materias: boleta.boletasGrupos.map((bg) => {
                const codigo = bg.materiaGrupo.materia.nombre;
                const grupo = bg.materiaGrupo.grupo.sigla;
                return `${codigo}-${grupo}`;
            }),
        };
        const whatsappUrl = this.qrService.generateWhatsAppUrlWithBoleta(boletaData);
        const qrCodeBase64 = await this.qrService.generateQrCodeBase64WithBoleta(boletaData);
        return {
            id: boleta.id,
            estado: boleta.estado,
            fechaRegistro: boleta.fechaRegistro,
            whatsappUrl,
            qrCode: qrCodeBase64,
            estudiante: boleta.estudiante,
            periodo: boleta.periodo,
            materias: boleta.boletasGrupos.map((bg) => ({
                id: bg.materiaGrupo.id,
                materia: bg.materiaGrupo.materia.nombre,
                nivel: bg.materiaGrupo.materia.nivel,
                grupo: bg.materiaGrupo.grupo.sigla,
                horario: bg.materiaGrupo.horario,
            })),
        };
    }
};
exports.EstudiantesService = EstudiantesService;
exports.EstudiantesService = EstudiantesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        qr_service_1.QrService])
], EstudiantesService);
//# sourceMappingURL=estudiantes.service.js.map