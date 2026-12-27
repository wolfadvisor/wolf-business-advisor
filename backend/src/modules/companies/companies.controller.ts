import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpException,
} from '@nestjs/common';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { ResponseCompanyDto } from './dto/response-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @HttpCode(201)
  async criar(@Body() dto: CreateCompanyDto): Promise<ResponseCompanyDto> {
    return this.companiesService.criar(dto);
  }

  @Get()
  async listar(): Promise<ResponseCompanyDto[]> {
    return this.companiesService.listar();
  }

  @Get(':id')
  async buscarPorId(@Param('id') id: string): Promise<ResponseCompanyDto> {
    return this.companiesService.buscarPorId(id);
  }

  @Patch(':id')
  @HttpCode(200)
  async atualizar(@Param('id') id: string, @Body() dto: UpdateCompanyDto): Promise<ResponseCompanyDto> {
    return this.companiesService.atualizar(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async deletar(@Param('id') id: string): Promise<void> {
    return this.companiesService.deletar(id);
  }
}
