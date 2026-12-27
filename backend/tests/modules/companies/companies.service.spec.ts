import { Test } from '@nestjs/testing';
import { CompaniesService } from '../../../src/modules/companies/companies.service';
import { CompanyEntity } from '../../../src/database/entities/CompanyEntity';
import { CreateCompanyDto } from '../../../src/modules/companies/dto/create-company.dto';
import { ResponseCompanyDto } from '../../../src/modules/companies/dto/response-company.dto';
import { getRepositoryToken } from '@nestjs/typeorm';

import { beforeEach, describe, it, expect, jest } from '@jest/globals';

const mockCompanyRepository = () => ({
  find: jest.fn(),
  findOneBy: jest.fn(),
  existsBy: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
  delete: jest.fn(),
});

let service: CompaniesService;

beforeEach(async () => {
  const module = await Test.createTestingModule({
    providers: [
      CompaniesService,
      {
        provide: getRepositoryToken(CompanyEntity),
        useValue: mockCompanyRepository(),
      },
    ],
  }).compile();

  service = module.get(CompaniesService);
  jest.clearAllMocks();
});

/* ---------- HELPERS ---------- */

function criarEmpresa(): CompanyEntity {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000' as string,
    name: 'Empresa Teste LTDA',
    address: 'Endereço de Teste',
    country: 'Brasil',
    companyRegistrationNumber: '12345678',
    taxNumber: '987654321',
    email: 'teste@empresa.com',
    phone: '+5511987654321',
    createdAt: new Date(),
  } as CompanyEntity;
}

function criarCreateCompanyRequest(): CreateCompanyDto {
  return {
    name: 'Nova Empresa LTDA',
    address: 'Endereço novo',
    country: 'Brasil',
    companyRegistrationNumber: '87654321',
    taxNumber: '123456789',
    email: 'novo@empresa.com',
    phone: '+5511987654321',
  };
}

/* ---------- CENÁRIOS DE CRIAÇÃO ---------- */

describe('Criar empresa', () => {
  describe('deveCriarEmpresaComSucesso', () => {
    it('deve criar empresa com dados válidos', async () => {
      // Arrange
      const dto = criarCreateCompanyRequest();
      const empresaCriada = criarEmpresa();
      (service['companyRepository'] as any).create.mockResolvedValue(
        empresaCriada,
      );
      (service['companyRepository'] as any).save.mockResolvedValue(
        empresaCriada,
      );

      // Act
      const result = await service.criar(dto);

      // Assert
      expect(result).toBeDefined();
      expect((result as ResponseCompanyDto).id).toBe(
        '550e8400-e29b-41d4-a716-446655440000',
      );
      expect((result as ResponseCompanyDto).name).toBe('Empresa Teste LTDA');
    });
  });

  describe('deveLancarExcecaoQuandoEmailDuplicado', () => {
    it('deve lançar ConflictException quando e-mail já existir', async () => {
      // Arrange
      const dto = criarCreateCompanyRequest();
      (service['companyRepository'] as any).existsBy.mockResolvedValue(true);

      // Act & Assert
      await expect(service.criar(dto)).rejects.toThrow('ConflictException');
      expect((service['companyRepository'] as any).save).not.toHaveBeenCalled();
    });
  });

  describe('deveCriarEmpresaSemEmail', () => {
    it('deve permitir cadastro sem e-mail', async () => {
      // Arrange
      const dto = {
        name: 'Empresa Sem Email',
      } as CreateCompanyDto;
      const empresaSemEmail = {
        ...criarEmpresa(),
        email: null,
      } as CompanyEntity;
      (service['companyRepository'] as any).create.mockResolvedValue(
        empresaSemEmail,
      );
      (service['companyRepository'] as any).save.mockResolvedValue(
        empresaSemEmail,
      );

      // Act
      const result = await service.criar(dto);

      // Assert
      expect(result).toBeDefined();
      expect(result.email).toBeNull();
    });
  });
});

/* ---------- CENÁRIOS DE BUSCA ---------- */

describe('Buscar empresa', () => {
  describe('deveBuscarEmpresaPorIdComSucesso', () => {
    it('deve buscar empresa por UUID existente', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      (service['companyRepository'] as any).findOneBy.mockResolvedValue(
        criarEmpresa(),
      );

      // Act
      const result = await service.buscarPorId(uuid);

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe(uuid);
    });
  });

  describe('deveLancarExcecaoQuandoEmpresaNaoExiste', () => {
    it('deve lançar NotFoundException quando UUID inexistente', async () => {
      // Arrange
      (service['companyRepository'] as any).findOneBy.mockResolvedValue(null);

      // Act & Assert
      await expect(service.buscarPorId('inexistente')).rejects.toThrow(
        'NotFoundException',
      );
    });
  });
});

/* ---------- CENÁRIOS DE LISTAGEM ---------- */

describe('Listar empresas', () => {
  describe('deveListarTodasEmpresas', () => {
    it('deve retornar lista de empresas', async () => {
      // Arrange
      const empresas = [criarEmpresa(), criarEmpresa()];
      (service['companyRepository'] as any).find.mockResolvedValue(empresas);

      // Act
      const result = await service.listar();

      // Assert
      expect(result).toHaveLength(2);
    });
  });

  describe('deveRetornarListaVaziaQuandoNaoHaEmpresas', () => {
    it('deve retornar lista vazia quando não houver empresas', async () => {
      // Arrange
      (service['companyRepository'] as any).find.mockResolvedValue([]);

      // Act
      const result = await service.listar();

      // Assert
      expect(result).toEqual([]);
    });
  });
});

/* ---------- CENÁRIOS DE ATUALIZAÇÃO ---------- */

describe('Atualizar empresa', () => {
  describe('deveAtualizarEmpresaComSucesso', () => {
    it('deve atualizar empresa existente', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const dto = { name: 'Nome Atualizado' } as any;
      const empresaAtualizada = { ...criarEmpresa(), name: 'Nome Atualizado' };
      (service['companyRepository'] as any).findOneBy.mockResolvedValue(
        criarEmpresa(),
      );
      (service['companyRepository'] as any).save.mockResolvedValue(
        empresaAtualizada,
      );

      // Act
      const result = await service.atualizar(uuid, dto);

      // Assert
      expect(result).toBeDefined();
      expect(result.name).toBe('Nome Atualizado');
    });
  });

  describe('deveLancarExcecaoAoAtualizarEmpresaInexistente', () => {
    it('deve lançar NotFoundException quando UUID inexistente', async () => {
      // Arrange
      (service['companyRepository'] as any).findOneBy.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.atualizar('inexistente', { name: 'Teste' } as any),
      ).rejects.toThrow('NotFoundException');
    });
  });

  describe('devePermitirManterOProprioEmail', () => {
    it('deve permitir manter o mesmo e-mail da empresa', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';

      const empresaExistente = {
        ...criarEmpresa(),
        id: uuid,
        email: 'teste@empresa.com',
      };

      const dto = {
        email: 'teste@empresa.com',
      } as any;

      (service['companyRepository'] as any).findOneBy.mockResolvedValue(
        empresaExistente,
      );

      (service['companyRepository'] as any).save.mockResolvedValue(
        empresaExistente,
      );

      // Act
      const resultado = await service.atualizar(uuid, dto);

      // Assert
      expect(resultado).toEqual(
        expect.objectContaining({
          id: uuid,
          email: 'teste@empresa.com',
        }),
      );

      expect(
        (service['companyRepository'] as any).existsBy,
      ).not.toHaveBeenCalled();

      expect((service['companyRepository'] as any).save).toHaveBeenCalled();
    });
  });

  describe('deveLancarExcecaoQuandoAtualizarParaEmailDeOutraEmpresa', () => {
    it('deve lançar ConflictException quando e-mail pertencer a outra empresa', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const dto = { email: 'outro@empresa.com' } as any;
      (service['companyRepository'] as any).existsBy.mockResolvedValue(true);
      (service['companyRepository'] as any).findOneBy.mockResolvedValue(
        criarEmpresa(),
      );

      // Act & Assert
      await expect(service.atualizar(uuid, dto)).rejects.toThrow(
        'ConflictException',
      );
    });
  });

  describe('deveAtualizarEmpresaSemAlterarCamposNaoInformados', () => {
    it('deve preservar campos não informados no request', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const dto = { name: 'Nome Atualizado' } as any;
      const empresaExistente = criarEmpresa();
      const empresaAtualizada = {
        ...empresaExistente,
        name: 'Nome Atualizado',
      };
      (service['companyRepository'] as any).findOneBy.mockResolvedValue(
        empresaExistente,
      );
      (service['companyRepository'] as any).save.mockResolvedValue(
        empresaAtualizada,
      );

      // Act
      const result = await service.atualizar(uuid, dto);

      // Assert
      expect(result.name).toBe('Nome Atualizado');
      expect(result.email).toBe(empresaExistente.email);
    });
  });
});

/* ---------- CENÁRIOS DE DELEÇÃO ---------- */

describe('Deletar empresa', () => {
  describe('deveDeletarEmpresaComSucesso', () => {
    it('deve deletar empresa existente', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      (service['companyRepository'] as any).findOneBy.mockResolvedValue(
        criarEmpresa(),
      );
      (service['companyRepository'] as any).remove.mockResolvedValue(undefined);

      // Act
      await service.deletar(uuid);

      // Assert
      expect((service['companyRepository'] as any).remove).toHaveBeenCalledWith(
        expect.objectContaining({
          id: uuid,
          name: 'Empresa Teste LTDA',
          email: 'teste@empresa.com',
        }),
      );
    });
  });

  describe('deveLancarExcecaoAoDeletarEmpresaInexistente', () => {
    it('deve lançar NotFoundException quando UUID inexistente', async () => {
      // Arrange
      (service['companyRepository'] as any).findOneBy.mockResolvedValue(null);

      // Act & Assert
      await expect(service.deletar('inexistente')).rejects.toThrow(
        'NotFoundException',
      );
    });
  });

  describe('deveLancarExcecaoQuandoEmpresaPossuiRelacionamentos', () => {
    it('deve traduzir violação de chave estrangeira para ConflictException', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const pgError = {
        code: '23503',
        detail: 'Violation of foreign key constraint',
      };
      (service['companyRepository'] as any).findOneBy.mockResolvedValue(
        criarEmpresa(),
      );
      (service['companyRepository'] as any).remove.mockRejectedValue(pgError);

      // Act & Assert
      await expect(service.deletar(uuid)).rejects.toThrow('ConflictException');
    });
  });
});
