import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsEmail, IsOptional, MaxLength } from 'class-validator';
import { CreateCompanyDto } from './create-company.dto';

export class UpdateCompanyDto extends PartialType(
  OmitType(CreateCompanyDto, ['email'] as const),
) {
  @ApiPropertyOptional({
    description: 'E-mail comercial da empresa.',
    example: 'contact@wolftrading.com',
    maxLength: 100,
  })
  @IsOptional()
  @IsEmail({}, { message: 'O email informado é inválido.' })
  email?: string;
}
