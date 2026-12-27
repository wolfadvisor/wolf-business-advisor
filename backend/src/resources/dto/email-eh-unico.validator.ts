import { Injectable } from '@nestjs/common';
import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { CompaniesService } from '../../modules/companies/companies.service';

@Injectable()
@ValidatorConstraint({
  name: 'EmailEhUnico',
  async: true,
})
export class EmailEhUnicoValidator implements ValidatorConstraintInterface {
  constructor(private readonly companiesService: CompaniesService) {}

  async validate(value: string): Promise<boolean> {
    if (!value) {
      return true;
    }

    const emailExiste = await this.companiesService.emailExiste(value);

    return !emailExiste;
  }

  defaultMessage(): string {
    return 'Já existe uma empresa cadastrada com este e-mail';
  }
}

export const EmailEhUnico = (opcoesDeValidacao?: ValidationOptions) => {
  return (objeto: object, propriedade: string) => {
    registerDecorator({
      target: objeto.constructor,
      propertyName: propriedade,
      options: opcoesDeValidacao,
      constraints: [],
      validator: EmailEhUnicoValidator,
    });
  };
};
