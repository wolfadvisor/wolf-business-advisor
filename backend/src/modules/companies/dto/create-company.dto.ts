import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { EmailEhUnico } from '../../../resources/dto/email-eh-unico.validator';
import { CompanyEntity } from '../../../database/entities/CompanyEntity';

export class CreateCompanyDto {
  @ApiProperty({
    description: 'Nome comercial ou razão social da empresa.',
    example: 'Wolf Business Advisor LLC',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @ApiPropertyOptional({
    description: 'Endereço completo da empresa.',
    example: 'Business Bay, Dubai, UAE',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: 'País de registro da empresa.',
    example: 'United Arab Emirates',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  country?: string;

  @ApiPropertyOptional({
    description: 'Número de registro comercial.',
    example: 'CN-123456',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  companyRegistrationNumber?: string;

  @ApiPropertyOptional({
    description: 'Número de identificação fiscal.',
    example: 'TRN-100234567',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  taxNumber?: string;

  @ApiPropertyOptional({
    description: 'E-mail comercial da empresa.',
    example: 'contact@wolftrading.com',
    maxLength: 100,
  })
  @IsOptional()
  @IsEmail({}, { message: 'O e-mail informado é inválido' })
  @MaxLength(100)
  @EmailEhUnico(CompanyEntity, 'email', {
    message: 'Já existe uma empresa cadastrada com este e-mail',
  })
  email?: string;

  @ApiPropertyOptional({
    description: 'Telefone comercial da empresa.',
    example: '+971501234567',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;
}
