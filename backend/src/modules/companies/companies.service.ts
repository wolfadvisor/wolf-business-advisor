import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyEntity } from '../../database/entities/CompanyEntity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { ResponseCompanyDto } from './dto/response-company.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(CompanyEntity)
    private readonly companyRepository: Repository<CompanyEntity>,
  ) {}

  async emailExiste(email: string): Promise<boolean> {
    return this.companyRepository.existsBy({ email });
  }

  async criar(request: CreateCompanyDto): Promise<ResponseCompanyDto> {
    if (request.email) {
      const emailExists = await this.companyRepository.existsBy({
        email: request.email,
      });
      if (emailExists) {
        throw new ConflictException(
          'ConflictException: Ja existe uma empresa cadastrada com este e-mail',
        );
      }
    }

    const entity = this.companyRepository.create({
      name: request.name,
      address: request.address,
      country: request.country,
      companyRegistrationNumber: request.companyRegistrationNumber,
      taxNumber: request.taxNumber,
      email: request.email,
      phone: request.phone,
    } as CompanyEntity);

    const result = await this.companyRepository.save(entity);

    return {
      id: result.id,
      name: result.name,
      address: result.address,
      country: result.country,
      companyRegistrationNumber: result.companyRegistrationNumber,
      taxNumber: result.taxNumber,
      email: result.email,
      phone: result.phone,
      createdAt: result.createdAt,
    } as ResponseCompanyDto;
  }

  async listar(): Promise<ResponseCompanyDto[]> {
    const companies = await this.companyRepository.find();
    return companies.map((c) => ({
      id: c.id,
      name: c.name,
      address: c.address,
      country: c.country,
      companyRegistrationNumber: c.companyRegistrationNumber,
      taxNumber: c.taxNumber,
      email: c.email,
      phone: c.phone,
      createdAt: c.createdAt,
    }));
  }

  async buscarPorId(id: string): Promise<ResponseCompanyDto> {
    const company = await this.companyRepository.findOneBy({ id });
    if (!company) {
      throw new NotFoundException('NotFoundException: Empresa nao encontrada');
    }
    return {
      id: company.id,
      name: company.name,
      address: company.address,
      country: company.country,
      companyRegistrationNumber: company.companyRegistrationNumber,
      taxNumber: company.taxNumber,
      email: company.email,
      phone: company.phone,
      createdAt: company.createdAt,
    };
  }

  async atualizar(id: string, request: any): Promise<ResponseCompanyDto> {
    const existingCompany = await this.companyRepository.findOneBy({ id });
    if (!existingCompany) {
      throw new NotFoundException('NotFoundException: Empresa nao encontrada');
    }

    if (request.email && request.email !== existingCompany.email) {
      const emailExists = await this.companyRepository.existsBy({
        email: request.email,
      });
      if (emailExists) {
        throw new ConflictException(
          'ConflictException: Ja existe uma empresa cadastrada com este e-mail',
        );
      }
    }

    const updateData: any = { ...existingCompany };
    if (request.name !== undefined) updateData.name = request.name;
    if (request.address !== undefined) updateData.address = request.address;
    if (request.country !== undefined) updateData.country = request.country;
    if (request.companyRegistrationNumber !== undefined)
      updateData.companyRegistrationNumber = request.companyRegistrationNumber;
    if (request.taxNumber !== undefined)
      updateData.taxNumber = request.taxNumber;
    if (request.email !== undefined) updateData.email = request.email;
    if (request.phone !== undefined) updateData.phone = request.phone;

    const result = await this.companyRepository.save(
      updateData as CompanyEntity,
    );
    return {
      id: result.id,
      name: result.name,
      address: result.address,
      country: result.country,
      companyRegistrationNumber: result.companyRegistrationNumber,
      taxNumber: result.taxNumber,
      email: result.email,
      phone: result.phone,
      createdAt: result.createdAt,
    } as ResponseCompanyDto;
  }

  async deletar(id: string): Promise<void> {
    const company = await this.companyRepository.findOneBy({ id });
    if (!company) {
      throw new NotFoundException('NotFoundException: Empresa nao encontrada');
    }

    try {
      await this.companyRepository.remove(company);
    } catch (error) {
      if ((error as any).code === '23503') {
        throw new ConflictException(
          'ConflictException: Nao e possivel excluir a empresa porque ela possui relacionamentos com outros registros',
        );
      }
      throw error;
    }
  }
}
