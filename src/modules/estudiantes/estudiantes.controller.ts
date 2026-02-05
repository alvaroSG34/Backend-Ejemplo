import { Controller, Get, Param } from '@nestjs/common';
import { EstudiantesService } from './estudiantes.service';

@Controller('estudiantes')
export class EstudiantesController {
  constructor(private readonly estudiantesService: EstudiantesService) {}

  /**
   * GET /estudiantes
   * Lista todos los estudiantes
   */
  @Get()
  findAll() {
    return this.estudiantesService.findAll();
  }

  /**
   * GET /estudiantes/:registro
   * Busca un estudiante por su número de registro
   */
  @Get(':registro')
  findByRegistro(@Param('registro') registro: string) {
    return this.estudiantesService.findByRegistro(registro);
  }

  /**
   * GET /estudiantes/:registro/ultima-boleta
   * Devuelve la boleta más reciente del estudiante
   * (la del periodo con fecha_hasta más reciente)
   */
  @Get(':registro/ultima-boleta')
  findUltimaBoleta(@Param('registro') registro: string) {
    return this.estudiantesService.findUltimaBoleta(registro);
  }
}
