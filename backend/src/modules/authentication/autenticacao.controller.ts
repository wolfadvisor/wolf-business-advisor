import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AutenticacaoService } from './autenticacao.service';
import { AutenticaDTO } from './dto/autentica.dto';
import { RespostaAutenticacaoDTO } from './dto/resposta-autenticacao.dto';

@ApiTags('Autenticação')
@Controller('autenticacao')
export class AutenticacaoController {
  constructor(private readonly autenticacaoService: AutenticacaoService) {}

  @Post('/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Autenticar Usuario',
    description: 'Valida as credenciais do usuario e retorna um JWT token.',
  })
  @ApiOkResponse({
    description: 'Usuario autenticado com sucesso.',
    type: RespostaAutenticacaoDTO,
  })
  @ApiUnauthorizedResponse({
    description: 'Email ou senha invalidos.',
  })
  @ApiBadRequestResponse({
    description: 'Dados enviados invalidos.',
  })
  async login(@Body() { email, senha }: AutenticaDTO) {
    return this.autenticacaoService.login(email, senha);
  }
}
