import { DataSource, Repository } from 'typeorm';
import { ValidationArguments } from 'class-validator';
import { EmailEhUnicoValidator } from '../../src/resources/dto/email-eh-unico.validator';
import { CompanyEntity } from '../../src/database/entities/CompanyEntity';
import { beforeEach, describe, it, expect, jest } from '@jest/globals';

describe('EmailEhUnicoValidator', () => {
  let validator: EmailEhUnicoValidator;

  const getCountMock = jest.fn<() => Promise<number>>();
  const whereMock = jest.fn();
  const createQueryBuilderMock = jest.fn();

  const repositoryMock = {
    createQueryBuilder: createQueryBuilderMock,
  };

  const dataSourceMock = {
    getRepository: jest.fn(),
  };

  const args = {
    constraints: [CompanyEntity, 'email'],
    property: 'email',
  } as ValidationArguments;

  beforeEach(() => {
    jest.clearAllMocks();

    whereMock.mockReturnValue({
      getCount: getCountMock,
    });

    createQueryBuilderMock.mockReturnValue({
      where: whereMock,
    });

    dataSourceMock.getRepository.mockReturnValue(repositoryMock);

    validator = new EmailEhUnicoValidator(
      dataSourceMock as unknown as DataSource,
    );
  });

  it('deve retornar true quando email não existir', async () => {
    getCountMock.mockResolvedValue(0);

    const result = await validator.validate('novo@empresa.com', args);

    expect(result).toBe(true);
  });

  it('deve retornar false quando email já existir', async () => {
    getCountMock.mockResolvedValue(1);

    const result = await validator.validate('existente@empresa.com', args);

    expect(result).toBe(false);
  });

  it('deve retornar true quando email não for informado', async () => {
    const result = await validator.validate(undefined, args);

    expect(result).toBe(true);
    expect(dataSourceMock.getRepository).not.toHaveBeenCalled();
  });

  it('deve consultar o repositório da entidade informada', async () => {
    getCountMock.mockResolvedValue(0);

    await validator.validate('teste@empresa.com', args);

    expect(dataSourceMock.getRepository).toHaveBeenCalledWith(CompanyEntity);
  });

  it('deve consultar o campo email com o valor informado', async () => {
    getCountMock.mockResolvedValue(0);

    await validator.validate('teste@empresa.com', args);

    expect(whereMock).toHaveBeenCalledWith('registro.email = :value', {
      value: 'teste@empresa.com',
    });
  });

  it('deve propagar erro inesperado do banco de dados', async () => {
    getCountMock.mockRejectedValue(new Error('Database error'));

    await expect(validator.validate('teste@empresa.com', args)).rejects.toThrow(
      'Database error',
    );
  });

  it('deve rejeitar valores que não sejam strings', async () => {
    const result = await validator.validate(123, args);

    expect(result).toBe(false);
    expect(dataSourceMock.getRepository).not.toHaveBeenCalled();
  });
});
