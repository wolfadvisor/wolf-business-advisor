import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, MinLength } from 'class-validator';
import { EmailEhUnico } from '../validacao/email-eh-unico.validator';

export class AtualizaUsuarioDTO {
  @ApiPropertyOptional({
    description: 'Novo nome do usuário.',
    example: 'Carlos Ribeiro Atualizado',
  })
  @IsNotEmpty({ message: 'O nome não pode ser vazio' })
  @IsOptional()
  nome?: string;

  @ApiPropertyOptional({
    description: 'Novo endereço de e-mail. Deve ser único.',
    example: 'novoemail@teste.com',
  })
  @IsEmail(undefined, { message: 'O e-mail informado é inválido' })
  @EmailEhUnico({ message: 'Já existe um usuário com este e-mail' })
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({
    description: 'Nova senha. Deve possuir pelo menos 6 caracteres.',
    example: 'NovaSenha@123',
    minLength: 6,
  })
  @MinLength(6, { message: 'A senha precisa ter pelo menos 6 caracteres' })
  @IsOptional()
  senha?: string;
}
