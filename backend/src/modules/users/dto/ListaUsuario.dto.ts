import { ApiProperty } from '@nestjs/swagger';

export class ListaUsuarioDTO {
  @ApiProperty({
    description: 'Identificador único do usuário.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  readonly id: string;

  @ApiProperty({
    description: 'Nome completo do usuário.',
    example: 'Carlos Ribeiro',
  })
  readonly nome: string;

  constructor(id: string, nome: string) {
    this.id = id;
    this.nome = nome;
  }
}
