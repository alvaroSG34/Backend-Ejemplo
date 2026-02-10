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
   * Devuelve todas las boletas con QR en base64 y WhatsApp URL encriptada
   */
  @Get('with-qr')
  findAllWithQr() {
    return this.boletasService.findAllWithQr();
  }
}
