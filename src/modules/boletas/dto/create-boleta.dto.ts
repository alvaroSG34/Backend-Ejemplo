import {
  IsInt,
  IsArray,
  IsOptional,
  IsString,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBoletaDto {
  @IsInt()
  @Type(() => Number)
  estudianteId: number;

  @IsInt()
  @Type(() => Number)
  periodoId: number;

  @IsArray()
  @ArrayMinSize(1, { message: 'Debe inscribir al menos una materia-grupo' })
  @IsInt({ each: true })
  @Type(() => Number)
  materiaGrupoIds: number[];

  @IsOptional()
  @IsString()
  estado?: string;
}
