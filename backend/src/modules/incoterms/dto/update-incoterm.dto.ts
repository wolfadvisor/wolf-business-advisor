import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsIn,
  MaxLength,
  IsNotEmpty,
} from 'class-validator';
import { CreateIncotermDto } from './create-incoterm.dto';

export class UpdateIncotermDto extends PartialType(
  OmitType(CreateIncotermDto, ['code'] as const),
) {
  @ApiPropertyOptional({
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

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  code?: string;
}
