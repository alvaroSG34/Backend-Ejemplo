import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { QrService } from '../qr/qr.service';
import { BoletaData } from '../../utils/encryption';

@Injectable()
export class EstudiantesService {
  constructor(
    private prisma: PrismaService,
    private qrService: QrService,
  ) {}

  /**
   * Lista todos los estudiantes
   */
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

  /**
   * Busca un estudiante por su número de registro
   */
  async findByRegistro(registro: string) {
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
      throw new NotFoundException(
        `No se encontró estudiante con registro: ${registro}`,
      );
    }

    return estudiante;
  }

  /**
   * GET /estudiantes/:registro/ultima-boleta
   * Devuelve la boleta más reciente de un estudiante
   * (ordenada por periodo.fecha_hasta DESC)
   */
  async findUltimaBoleta(registro: string) {
    // Primero verificar que el estudiante existe
    const estudiante = await this.prisma.estudiante.findUnique({
      where: { registro },
    });

    if (!estudiante) {
      throw new NotFoundException(
        `No se encontró estudiante con registro: ${registro}`,
      );
    }

    // Buscar la boleta más reciente por fecha_hasta del periodo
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
      throw new NotFoundException(
        `El estudiante ${registro} no tiene boletas registradas`,
      );
    }

    // Construir objeto de boleta para encriptar
    const boletaData: BoletaData = {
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

    // Generar URL de WhatsApp y QR code con boleta encriptada
    const whatsappUrl = this.qrService.generateWhatsAppUrlWithBoleta(boletaData);
    const qrCodeBase64 = await this.qrService.generateQrCodeBase64WithBoleta(boletaData);

    // Formatear respuesta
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
}
