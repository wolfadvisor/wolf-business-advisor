import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class AutenticaDTO {
  constructor(email: string, senha: string) {
    this.email = email;
    this.senha = senha;
  }

  @ApiProperty({
    description: 'Endereço de email cadastrado do usuario.',
    example: 'usuario@test.com',
  })
  @IsEmail(undefined, { message: 'O Email informado não é valido.' })
  email: string;
  @ApiProperty({
    description: 'Senha de acesso do usuario',
    example: 'Senha@123',
  })
  @IsNotEmpty({ message: 'A senha não pode estar vazio.' })
  senha: string;
}
