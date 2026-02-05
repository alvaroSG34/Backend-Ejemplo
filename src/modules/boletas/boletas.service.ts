import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { QrService } from '../qr/qr.service';
import { CreateBoletaDto } from './dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class BoletasService {
  constructor(
    private prisma: PrismaService,
    private qrService: QrService,
  ) {}

  /**
   * Crea una nueva boleta con QR token único generado automáticamente
   */
  async create(createBoletaDto: CreateBoletaDto) {
    const { estudianteId, periodoId, materiaGrupoIds, estado } = createBoletaDto;

    // Generar QR token único
    const qrToken = uuidv4();

    // Crear boleta con sus materias-grupos en una transacción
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

    // Generar QR code como base64
    const qrCodeBase64 = await this.qrService.generateQrCodeBase64(qrToken);
    const whatsappUrl = this.qrService.generateWhatsAppUrl(qrToken);

    return {
      ...boleta,
      qrCode: qrCodeBase64,
      whatsappUrl,
    };
  }

  /**
   * Busca una boleta por su qr_token y devuelve información detallada
   * GET /boletas/:qrToken
   */
  async findByQrToken(qrToken: string) {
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
      throw new NotFoundException(
        `No se encontró boleta con el código QR: ${qrToken}`,
      );
    }

    // Generar URL de WhatsApp y QR code
    const whatsappUrl = this.qrService.generateWhatsAppUrl(qrToken);
    const qrCodeBase64 = await this.qrService.generateQrCodeBase64(qrToken);

    // Formatear respuesta
    return {
      id: boleta.id,
      estado: boleta.estado,
      fechaRegistro: boleta.fechaRegistro,
      qrToken: boleta.qrToken,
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

  /**
   * Lista todas las boletas (para administración)
   */
  async findAll() {
    return this.prisma.boleta.findMany({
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
        _count: {
          select: {
            boletasGrupos: true,
          },
        },
      },
      orderBy: {
        fechaRegistro: 'desc',
      },
    });
  }

  /**
   * Devuelve todas las boletas junto con QR base64 y WhatsApp URL
   */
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

    // Generar QR base64 en paralelo
    const results = await Promise.all(
      boletas.map(async (b) => {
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
            grupo: bg.materiaGrupo.grupo.sigla,
            horario: bg.materiaGrupo.horario,
          })),
        };
      }),
    );

    return results;
  }
}
