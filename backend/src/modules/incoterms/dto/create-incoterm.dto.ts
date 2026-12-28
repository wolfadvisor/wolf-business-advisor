import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsIn,
  MaxLength,
} from 'class-validator';

export class CreateIncotermDto {
  @ApiProperty({
    description: 'Código do incoterm (máximo 10 caracteres).',
    example: 'FOB',
    maxLength: 10,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  code!: string;

  @ApiProperty({
    description: 'Descrição do incoterm.',
    example: 'Free On Board',
    maxLength: 100,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  description?: string | null;

  @ApiPropertyOptional({
    description: 'Categoria do incoterm.',
    example: 'General',
    enum: ['General', 'Fuel'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['General', 'Fuel'])
  category?: string;
}