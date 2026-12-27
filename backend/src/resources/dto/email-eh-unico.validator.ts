import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { DataSource, EntityTarget, ObjectLiteral } from 'typeorm';

@Injectable()
@ValidatorConstraint({
  name: 'EmailEhUnico',
  async: true,
})
export class EmailEhUnicoValidator implements ValidatorConstraintInterface {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async validate(value: unknown, args: ValidationArguments): Promise<boolean> {
    // Campos opcionais não precisam de consulta ao banco.
    if (value === undefined || value === null || value === '') {
      return true;
    }

    if (typeof value !== 'string') {
      return false;
    }

    const [entity, property] = args.constraints as [
      EntityTarget<ObjectLiteral>,
      string,
    ];

    const repository = this.dataSource.getRepository(entity);

    const quantidade = await repository
      .createQueryBuilder('registro')
      .where(`registro.${property} = :value`, { value })
      .getCount();

    return quantidade === 0;
  }

  defaultMessage(): string {
    return 'Este e-mail já está cadastrado.';
  }
}

export function EmailEhUnico(
  entity: EntityTarget<ObjectLiteral>,
  property = 'email',
  options?: ValidationOptions,
): PropertyDecorator {
  return (target: object, propertyName: string | symbol) => {
    registerDecorator({
      target: target.constructor,
      propertyName: String(propertyName),
      options,
      constraints: [entity, property],
      validator: EmailEhUnicoValidator,
    });
  };
}
