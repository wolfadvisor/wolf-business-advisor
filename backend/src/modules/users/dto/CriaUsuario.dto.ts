import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, Matches, MinLength } from 'class-validator';
import { EmailEhUnico } from '../validacao/email-eh-unico.validator';

export class CriaUsuarioDTO {
  constructor(nome: string, email: string, senha: string) {
    this.nome = nome;
    this.email = email;
    this.senha = senha;
  }

  @ApiProperty({
    description: 'Nome completo do usuario',
    example: 'Carlos Ribeiro',
  })
  @IsNotEmpty({ message: 'O nome não pode ser vazio' })
  nome: string;

  @ApiProperty({
    description: 'Email unico para acesso.',
    example: 'email@teste.com',
  })
  @IsEmail(undefined, { message: 'O e-mail informado é inválido' })
  @EmailEhUnico({ message: 'Já existe um usuário com este e-mail' })
  email: string;

  @ApiProperty({
    description:
      'Senha forte (minino 6 caracteres, maiuscula, minuscula, um digito, um caractere especial)',
    example: 'Senha@123',
    minLength: 6,
    maxLength: 30,
  })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\W+).{6,30}$/, {
    message:
      'A senha deve conter pelo menos uma letra minuscula, maiscula, um digito, um caractere especial e ter entre 6 e 30 caracteres.',
  })
  @MinLength(6, { message: 'A senha precisa ter pelo menos 6 caracteres' })
  senha: string;
}
