import { ApiProperty } from '@nestjs/swagger';

export class ResponseCompanyDto {
  @ApiProperty({
    description: 'Identificador UUID da empresa.',
    format: 'uuid',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  id!: string;

  @ApiProperty({
    description: 'Nome comercial ou razão social da empresa.',
    example: 'Wolf Business Advisor LLC',
    maxLength: 150,
  })
  name!: string;

  @ApiProperty({
    description: 'Endereço completo da empresa.',
    example: 'Business Bay, Dubai, UAE',
    nullable: true,
  })
  address!: string | null;

  @ApiProperty({
    description: 'País de registro da empresa.',
    example: 'United Arab Emirates',
    nullable: true,
  })
  country!: string | null;

  @ApiProperty({
    description: 'Número de registro comercial.',
    example: 'CN-123456',
    nullable: true,
  })
  companyRegistrationNumber!: string | null;

  @ApiProperty({
    description: 'Número de identificação fiscal.',
    example: 'TRN-100234567',
    nullable: true,
  })
  taxNumber!: string | null;

  @ApiProperty({
    description: 'E-mail comercial da empresa.',
    example: 'contact@wolftrading.com',
    nullable: true,
  })
  email!: string | null;

  @ApiProperty({
    description: 'Telefone comercial da empresa.',
    example: '+971501234567',
    nullable: true,
  })
  phone!: string | null;

  @ApiProperty({
    description: 'Data e hora de criação do registro.',
    example: '2026-12-27T12:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  createdAt!: Date | null;
}
