import { ApiProperty } from '@nestjs/swagger';

export class UsuarioAutenticadoDTO {
  constructor(id: string, nome: string, email: string) {
    this.id = id;
    this.nome = nome;
    this.email = email;
  }

  @ApiProperty({
    description: 'Identificador UUID do Usuario',
    example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
  })
  id: string;
  @ApiProperty({
    description: 'Nome do Usuario',
    example: 'Carlos Ribeiro',
  })
  nome: string;
  @ApiProperty({
    description: 'email do Usuario',
    example: 'email@test.com',
  })
  email: string;
}

export class RespostaAutenticacaoDTO {
  constructor(access_token: string, usuario: UsuarioAutenticadoDTO) {
    this.access_token = access_token;
    this.usuario = usuario;
  }

  @ApiProperty({
    description: 'Token JWT utilizado para autenticacao',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  access_token: string;
  @ApiProperty({
    description: 'Dados publicos do usuario autenticado.',
    type: UsuarioAutenticadoDTO,
  })
  usuario: UsuarioAutenticadoDTO;
}
