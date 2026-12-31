import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { HashearSenhaPipe } from '../../resources/pipes/hashear-senha.pipe';
import { CustomLogger } from '../../resources/custom.module.service';
import { LogLevel } from '../../resources/enum/log-level.enum';

import { AutenticacaoGuard } from '../authentication/autenticacao.guard';
import { PermissionGuard } from '../authorization/permission.guard';
import { Permissoes } from '../authorization/decorators/permissoes.decorator';

import { IUserRequest } from './Interface/IUserRequest';
import { AtualizaUsuarioDTO } from './dto/AtualizaUsuario.dto';
import { CriaUsuarioDTO } from './dto/CriaUsuario.dto';
import { ListaUsuarioDTO } from './dto/ListaUsuario.dto';
import { UsuarioService } from './usuario.service';

@ApiTags('Usuarios')
@Controller('/usuarios')
export class UsuarioController {
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly logger: CustomLogger,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Cadastra um novo usuario.',
    description: 'Cria um usuário e atribui automaticamente o papel CLIENT.',
  })
  @ApiBody({
    type: CriaUsuarioDTO,
    examples: {
      usuarioPadrao: {
        summary: 'Exemplo de cadastro',
        value: {
          nome: 'Carlos Ribeiro',
          email: 'email@teste.com',
          senha: 'Senha@123',
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Usuario criado com sucesso',
    schema: {
      example: {
        usuario: {
          id: '550e8400-e29b-41d4-a716-446655440000',
          nome: 'Carlos Ribeiro',
        },
        messagem: 'usuário criado com sucesso',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Usuario já existente ou dados inválidos.',
  })
  async criaUsuario(
    @Body() { senha, ...dadosDoUsuario }: CriaUsuarioDTO,
    @Body('senha', HashearSenhaPipe) senhaHasheada: string,
  ) {
    const usuarioCriado = await this.usuarioService.criaUsuario({
      ...dadosDoUsuario,
      senha: senhaHasheada,
    });

    const usuarioDTO = new ListaUsuarioDTO(
      usuarioCriado.id,
      usuarioCriado.nome,
    );

    this.logger.registrar(
      LogLevel.LOG,
      'UsuarioController',
      'USUARIO_CADASTRADO',
      'Usuario cadastrado com sucesso.',
      {
        id: usuarioDTO.id,
        nome: usuarioDTO.nome,
      },
    );

    return {
      usuario: usuarioDTO,
      messagem: 'usuário criado com sucesso',
    };
  }

  @Get()
  @UseGuards(AutenticacaoGuard, PermissionGuard)
  @Permissoes('users:read')
  @ApiBearerAuth('access_token')
  @ApiOperation({
    summary: 'Lista todos os usuários.',
    description:
      'Retorna uma lista com o ID e o nome de todos os usuários cadastrados.',
  })
  @ApiOkResponse({
    description: 'Lista de usuários retornada com sucesso.',
    type: [ListaUsuarioDTO],
  })
  async listUsuarios() {
    return this.usuarioService.listUsuarios();
  }

  @Put('/:id')
  @UseGuards(AutenticacaoGuard)
  @ApiBearerAuth('access_token')
  @ApiOperation({
    summary: 'Atualiza um usuário existente.',
    description: 'Permite que o usuário atualize somente seus próprios dados.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador UUID do usuário',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiOkResponse({
    description: 'Usuário atualizado com sucesso.',
  })
  @ApiNotFoundResponse({
    description: 'Usuário não encontrado.',
  })
  async atualizaUsuario(
    @Param('id') id: string,
    @Req() request: IUserRequest,
    @Body() novosDados: AtualizaUsuarioDTO,
    @Body('senha', HashearSenhaPipe) senhaHasheada?: string,
  ) {
    if (request.usuario.sub !== id) {
      throw new ForbiddenException(
        'Você não pode atualizar os dados de outro usuário.',
      );
    }

    const dadosAtualizacao: AtualizaUsuarioDTO = { ...novosDados };

    delete dadosAtualizacao.senha;

    if (senhaHasheada !== undefined) {
      dadosAtualizacao.senha = senhaHasheada;
    }

    const usuarioAtualizado = await this.usuarioService.atualizaUsuario(
      id,
      dadosAtualizacao,
    );

    return {
      usuario: new ListaUsuarioDTO(
        usuarioAtualizado.id,
        usuarioAtualizado.nome,
      ),
      mensagem: 'usuário atualizado com sucesso',
    };
  }

  @Delete('/:id')
  @UseGuards(AutenticacaoGuard)
  @ApiBearerAuth('access_token')
  @ApiOperation({
    summary: 'Remove um usuário.',
    description: 'Permite que o usuário remova somente a própria conta.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador UUID do usuário',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiOkResponse({
    description: 'Usuário removido com sucesso.',
  })
  @ApiNotFoundResponse({
    description: 'Usuário não encontrado.',
  })
  async removeUsuario(@Param('id') id: string, @Req() request: IUserRequest) {
    if (request.usuario.sub !== id) {
      throw new ForbiddenException('Você não pode remover outro usuário.');
    }

    const usuarioRemovido = await this.usuarioService.deletaUsuario(id);

    return {
      usuario: usuarioRemovido,
      messagem: 'usuário removido com sucesso',
    };
  }
}
