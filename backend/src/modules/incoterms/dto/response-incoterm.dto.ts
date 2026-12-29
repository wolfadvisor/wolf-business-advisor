import { ApiProperty } from '@nestjs/swagger';

export class ResponseIncotermDto {
  @ApiProperty({
    description: 'Identificador UUID do incoterm.',
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id!: string;

  @ApiProperty({
    description: 'Código do incoterm.',
    example: 'FOB',
    maxLength: 10,
  })
  code!: string;

  @ApiProperty({
    description: 'Descrição do incoterm.',
    example: 'Free On Board',
    nullable: true,
  })
  description!: string | null;

  @ApiProperty({
    description: 'Categoria do incoterm.',
    example: 'General',
  })
  category!: string;
}