import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BoletasService } from './boletas.service';
import { CreateBoletaDto } from './dto';

@Controller('boletas')
export class BoletasController {
  constructor(private readonly boletasService: BoletasService) {}

  /**
   * POST /boletas
   * Crea una nueva boleta con QR token generado automáticamente
   */
  @Post()
  create(@Body() createBoletaDto: CreateBoletaDto) {
    return this.boletasService.create(createBoletaDto);
  }

  /**
   * GET /boletas
   * Lista todas las boletas (admin)
   */
  @Get()
  findAll() {
    return this.boletasService.findAll();
  }

  /**
   * GET /boletas/with-qr
   * Devuelve todas las boletas con QR en base64 y WhatsApp URL
   */
  @Get('with-qr')
  findAllWithQr() {
    return this.boletasService.findAllWithQr();
  }

  /**
   * GET /boletas/:qrToken
   * Devuelve información detallada de la boleta dado un qr_token
   * Incluye: estudiante, periodo, materias inscritas, QR code y WhatsApp URL
   */
  @Get(':qrToken')
  findByQrToken(@Param('qrToken') qrToken: string) {
    return this.boletasService.findByQrToken(qrToken);
  }
}
