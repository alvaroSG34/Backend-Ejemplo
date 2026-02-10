import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { QrService } from '../qr/qr.service';
import { CreateBoletaDto } from './dto';
import { BoletaData } from '../../utils/encryption';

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

    // Crear boleta con sus materias-grupos en una transacción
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

    // Construir objeto de boleta para encriptar
    const boletaData: BoletaData = {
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

    // Generar QR code y URL con boleta encriptada
    const qrCode = await this.qrService.generateQrCodeBase64WithBoleta(boletaData);
    const whatsappUrl = this.qrService.generateWhatsAppUrlWithBoleta(boletaData);

    return {
      ...boletaData,
      qrCode,
      whatsappUrl,
      estado: boleta.estado
    };
  }



  /**
   * Lista todas las boletas (para administración)
   */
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

    // Devolver solo la estructura solicitada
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

  /**
   * Devuelve todas las boletas junto con QR base64 y WhatsApp URL
   */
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

    // Generar QR codes con boletas encriptadas en paralelo
    const results = await Promise.all(
      boletas.map(async (b) => {
        // Construir objeto de boleta para encriptar
        const boletaData: BoletaData = {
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
      }),
    );

    return results;
  }
}
