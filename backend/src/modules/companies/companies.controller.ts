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

import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { ResponseCompanyDto } from './dto/response-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@ApiTags('Companies')
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({
    summary: 'Cadastrar empresa',
    description: 'Cria uma nova empresa no sistema.',
  })
  @ApiBody({ type: CreateCompanyDto })
  @ApiCreatedResponse({
    description: 'Empresa cadastrada com sucesso.',
    type: ResponseCompanyDto,
  })
  @ApiBadRequestResponse({
    description: 'Dados inválidos ou e-mail em formato incorreto.',
  })
  @ApiConflictResponse({
    description: 'Já existe uma empresa cadastrada com este e-mail.',
  })
  async criar(@Body() dto: CreateCompanyDto): Promise<ResponseCompanyDto> {
    return this.companiesService.criar(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar empresas',
    description: 'Retorna todas as empresas cadastradas.',
  })
  @ApiOkResponse({
    description: 'Lista de empresas retornada com sucesso.',
    type: ResponseCompanyDto,
    isArray: true,
  })
  async listar(): Promise<ResponseCompanyDto[]> {
    return this.companiesService.listar();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Buscar empresa por ID',
    description: 'Retorna os dados de uma empresa específica.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador UUID da empresa.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiOkResponse({
    description: 'Empresa encontrada.',
    type: ResponseCompanyDto,
  })
  @ApiBadRequestResponse({
    description: 'Identificador UUID inválido.',
  })
  @ApiNotFoundResponse({
    description: 'Empresa não encontrada.',
  })
  async buscarPorId(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<ResponseCompanyDto> {
    return this.companiesService.buscarPorId(id);
  }

  @Patch(':id')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Atualizar empresa',
    description: 'Atualiza parcialmente os dados de uma empresa.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador UUID da empresa.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiBody({ type: UpdateCompanyDto })
  @ApiOkResponse({
    description: 'Empresa atualizada com sucesso.',
    type: ResponseCompanyDto,
  })
  @ApiBadRequestResponse({
    description: 'Dados enviados são inválidos.',
  })
  @ApiNotFoundResponse({
    description: 'Empresa não encontrada.',
  })
  @ApiConflictResponse({
    description: 'E-mail já pertence a outra empresa.',
  })
  async atualizar(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateCompanyDto,
  ): Promise<ResponseCompanyDto> {
    return this.companiesService.atualizar(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Excluir empresa',
    description: 'Remove uma empresa pelo seu identificador.',
  })
  @ApiParam({
    name: 'id',
    description: 'Identificador UUID da empresa.',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @ApiNoContentResponse({
    description: 'Empresa excluída com sucesso.',
  })
  @ApiBadRequestResponse({
    description: 'Identificador UUID inválido.',
  })
  @ApiNotFoundResponse({
    description: 'Empresa não encontrada.',
  })
  @ApiConflictResponse({
    description: 'Empresa possui relacionamentos e não pode ser excluída.',
  })
  async deletar(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<void> {
    return this.companiesService.deletar(id);
  }
}
