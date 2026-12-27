import { Test } from '@nestjs/testing';
import { EmailEhUnicoValidator } from '../../src/resources/dto/email-eh-unico.validator';
import { CompaniesService } from '../../src/modules/companies/companies.service';

import { getRepositoryToken } from '@nestjs/typeorm';

import { beforeEach, describe, it, expect, jest } from '@jest/globals';
import { CompanyEntity } from '../../src/database/entities/CompanyEntity';

const mockCompaniesRepository = () => ({
  existsBy: jest.fn(),
});

let validator: EmailEhUnicoValidator;

beforeEach(async () => {
  const module = await Test.createTestingModule({
    providers: [
      EmailEhUnicoValidator,
      {
        provide: getRepositoryToken(CompanyEntity),
        useValue: mockCompaniesRepository(),
      },
      {
        provide: CompaniesService,
        useValue: {
          emailExiste: jest.fn(),
        },
      },
    ],
  }).compile();

  validator = module.get(EmailEhUnicoValidator);
});

describe('EmailEhUnico Validator', () => {
  describe('deveRetornarTrueQuandoEmailNaoExiste', () => {
    it('deve retornar true quando e-mail não existir no banco', async () => {
      // Arrange
      const value = 'novo@empresa.com';
      (validator as any).companiesService.emailExiste.mockResolvedValue(false);

      // Act
      const result = await validator.validate(value);

      // Assert
      expect(result).toBe(true);
    });
  });

  describe('deveRetornarFalseQuandoEmailJaExiste', () => {
    it('deve retornar false quando e-mail já existir no banco', async () => {
      // Arrange
      const value = 'existente@empresa.com';
      (validator as any).companiesService.emailExiste.mockResolvedValue(true);

      // Act
      const result = await validator.validate(value);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('deveRetornarTrueQuandoEmailNaoFoiInformado', () => {
    it('deve retornar true quando e-mail não for informado', async () => {
      // Arrange
      const value = undefined;

      // Act
      const result = await validator.validate(value);

      // Assert
      expect(result).toBe(true);
    });
  });

  describe('deveConsultarCompaniesService', () => {
    it('deve chamar emailExiste do CompaniesService', async () => {
      // Arrange
      const value = 'teste@empresa.com';
      (validator as any).companiesService.emailExiste.mockResolvedValue(false);

      // Act
      await validator.validate(value);

      // Assert
      expect(validator['companiesService'].emailExiste).toHaveBeenCalledWith(
        value,
      );
    });
  });

  describe('devePropagarErroInesperadoDoRepository', () => {
    it('deve propagar erro inesperado do repository', async () => {
      // Arrange
      const value = 'teste@empresa.com';
      (validator as any).companiesService.emailExiste.mockRejectedValue(
        new Error('Database error'),
      );

      // Act & Assert
      await expect(validator.validate(value)).rejects.toThrow('Database error');
    });
  });
});
