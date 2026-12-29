import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  ParseUUIDPipe,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';

import { IncotermsService } from './incoterms.service';
import { CreateIncotermDto } from './dto/create-incoterm.dto';
import { ResponseIncotermDto } from './dto/response-incoterm.dto';
import { UpdateIncotermDto } from './dto/update-incoterm.dto';

@ApiTags('Incoterms')
@Controller('incoterms')
export class IncotermsController {
  constructor(private readonly incotermsService: IncotermsService) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({
    summary: 'Cadastrar incoterm',
    description: 'Cria um novo incoterm no sistema.',
  })
  @ApiBody({ type: CreateIncotermDto })
  @ApiCreatedResponse({
    description: 'Incoterm cadastrado com sucesso.',
    type: ResponseIncotermDto,
  })
  @ApiBadRequestResponse({
    description: 'Dados inválidos ou código em formato/tamanho incorreto.',
  })
  @ApiConflictResponse({
    description: 'Já existe um incoterm cadastrado com este código.',
  })
  async criar(@Body() dto: CreateIncotermDto): Promise<ResponseIncotermDto> {
    return this.incotermsService.criar(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar incoterms',
    description: 'Retorna todas as incoterms cadastradas.',
  })
  @ApiOkResponse({
    description: 'Lista de incoterms retornada com sucesso.',
    type: ResponseIncotermDto,
    isArray: true,
  })
  async listar(): Promise<ResponseIncotermDto[]> {
    return this.incotermsService.listar();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Buscar incoterm por ID',
    description: 'Retorna os dados de um incoterm específico.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador UUID do incoterm.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiOkResponse({
    description: 'Incoterm encontrado.',
    type: ResponseIncotermDto,
  })
  @ApiBadRequestResponse({
    description: 'Identificador UUID inválido.',
  })
  @ApiNotFoundResponse({
    description: 'Incoterm não encontrado.',
  })
  async buscarPorId(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<ResponseIncotermDto> {
    return this.incotermsService.buscarPorId(id);
  }

  @Patch(':id')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Atualizar incoterm',
    description: 'Atualiza parcialmente os dados de um incoterm.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador UUID do incoterm.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({ type: UpdateIncotermDto })
  @ApiOkResponse({
    description: 'Incoterm atualizado com sucesso.',
    type: ResponseIncotermDto,
  })
  @ApiBadRequestResponse({
    description: 'Dados enviados são inválidos.',
  })
  @ApiNotFoundResponse({
    description: 'Incoterm não encontrado.',
  })
  @ApiConflictResponse({
    description: 'Código pertencente a outro registro.',
  })
  async atualizar(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateIncotermDto,
  ): Promise<ResponseIncotermDto> {
    return this.incotermsService.atualizar(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Excluir incoterm',
    description: 'Remove um incoterm pelo seu identificador.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador UUID do incoterm.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiNoContentResponse({
    description: 'Incoterm excluído com sucesso.',
  })
  @ApiBadRequestResponse({
    description: 'Identificador UUID inválido.',
  })
  @ApiNotFoundResponse({
    description: 'Incoterm não encontrado.',
  })
  @ApiConflictResponse({
    description: 'Incoterm possui contratos relacionados e não pode ser excluído.',
  })
  async deletar(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<void> {
    return this.incotermsService.deletar(id);
  }
}