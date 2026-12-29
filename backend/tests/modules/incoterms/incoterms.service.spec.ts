import { Test } from '@nestjs/testing';
import { IncotermsService } from '../../../src/modules/incoterms/incoterms.service';
import { IncotermEntity } from '../../../src/database/entities/incoterm.entity';
import { CreateIncotermDto } from '../../../src/modules/incoterms/dto/create-incoterm.dto';
import { ResponseIncotermDto } from '../../../src/modules/incoterms/dto/response-incoterm.dto';
import { getRepositoryToken } from '@nestjs/typeorm';

import { beforeEach, describe, it, expect, jest } from '@jest/globals';

const mockIncotermRepository = () => ({
  find: jest.fn(),
  findOneBy: jest.fn(),
  existsBy: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
});

let service: IncotermsService;

beforeEach(async () => {
  const module = await Test.createTestingModule({
    providers: [
      IncotermsService,
      {
        provide: getRepositoryToken(IncotermEntity),
        useValue: mockIncotermRepository(),
      },
      {
        provide: 'CustomLogger',
        useValue: { registrar: jest.fn() },
      },
    ],
  }).compile();

  service = module.get(IncotermsService);
  jest.clearAllMocks();
});

/* ---------- HELPERS ---------- */

function criarIncoterm(): IncotermEntity {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000' as string,
    code: 'FOB',
    description: 'Free On Board',
    category: 'General',
  } as IncotermEntity;
}

function criarCreateIncotermDto(): CreateIncotermDto {
  return {
    code: 'CIF',
    description: 'Cost, Insurance and Freight',
    category: 'General',
  };
}

/* ---------- CENÁRIOS DE CRIAÇÃO ---------- */

describe('Criar incoterm', () => {
  describe('deveCriarIncotermComSucesso', () => {
    it('deve criar incoterm com dados válidos', async () => {
      // Arrange
      const dto = criarCreateIncotermDto();
      const incotermCriado = criarIncoterm();
      (service['incotermRepository'] as any).create.mockResolvedValue(
        incotermCriado,
      );
      (service['incotermRepository'] as any).save.mockResolvedValue(
        incotermCriado,
      );

      // Act
      const result = await service.criar(dto);

      // Assert
      expect(result).toBeDefined();
      expect((result as ResponseIncotermDto).id).toBe(
        '550e8400-e29b-41d4-a716-446655440000',
      );
      expect((result as ResponseIncotermDto).code).toBe('FOB');
    });
  });

  describe('deveLancarExcecaoQuandoCodeDuplicado', () => {
    it('deve lançar ConflictException quando código já existir', async () => {
      // Arrange
      const dto = criarCreateIncotermDto();
      (service['incotermRepository'] as any).existsBy.mockResolvedValue(true);

      // Act & Assert
      await expect(service.criar(dto)).rejects.toThrow('ConflictException');
      expect((service['incotermRepository'] as any).save).not.toHaveBeenCalled();
    });
  });

  describe('deveCriarIncotermSemCamposOpcionais', () => {
    it('deve permitir cadastro sem descrição', async () => {
      // Arrange
      const dto = {
        code: 'EXW',
      } as CreateIncotermDto;
      const incotermSemDescricao = {
        ...criarIncoterm(),
        description: null,
      } as IncotermEntity;
      (service['incotermRepository'] as any).create.mockResolvedValue(
        incotermSemDescricao,
      );
      (service['incotermRepository'] as any).save.mockResolvedValue(
        incotermSemDescricao,
      );

      // Act
      const result = await service.criar(dto);

      // Assert
      expect(result).toBeDefined();
      expect(result.description).toBeNull();
    });
  });
});

/* ---------- CENÁRIOS DE BUSCA ---------- */

describe('Buscar incoterm', () => {
  describe('deveBuscarPorIdComSucesso', () => {
    it('deve buscar incoterm por UUID existente', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      (service['incotermRepository'] as any).findOneBy.mockResolvedValue(
        criarIncoterm(),
      );

      // Act
      const result = await service.buscarPorId(uuid);

      // Assert
      expect(result).toBeDefined();
      expect(result.id).toBe(uuid);
    });
  });

  describe('deveLancarExcecaoQuandoNaoExiste', () => {
    it('deve lançar NotFoundException quando UUID inexistente', async () => {
      // Arrange
      (service['incotermRepository'] as any).findOneBy.mockResolvedValue(null);

      // Act & Assert
      await expect(service.buscarPorId('inexistente')).rejects.toThrow(
        'NotFoundException',
      );
    });
  });
});

/* ---------- CENÁRIOS DE LISTAGEM ---------- */

describe('Listar incoterms', () => {
  describe('deveListarTodos', () => {
    it('deve retornar lista de incoterms', async () => {
      // Arrange
      const incoterms = [criarIncoterm(), criarIncoterm()];
      (service['incotermRepository'] as any).find.mockResolvedValue(incoterms);

      // Act
      const result = await service.listar();

      // Assert
      expect(result).toHaveLength(2);
    });
  });

  describe('deveRetornarListaVazia', () => {
    it('deve retornar lista vazia quando não houver incoterms', async () => {
      // Arrange
      (service['incotermRepository'] as any).find.mockResolvedValue([]);

      // Act
      const result = await service.listar();

      // Assert
      expect(result).toEqual([]);
    });
  });
});

/* ---------- CENÁRIOS DE ATUALIZAÇÃO ---------- */

describe('Atualizar incoterm', () => {
  describe('deveAtualizarIncotermComSucesso', () => {
    it('deve atualizar incoterm existente', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const dto = { code: 'CIF' } as any;
      const incotermAtualizado = { ...criarIncoterm(), code: 'CIF' };
      (service['incotermRepository'] as any).findOneBy.mockResolvedValue(
        criarIncoterm(),
      );
      (service['incotermRepository'] as any).save.mockResolvedValue(
        incotermAtualizado,
      );

      // Act
      const result = await service.atualizar(uuid, dto);

      // Assert
      expect(result).toBeDefined();
      expect(result.code).toBe('CIF');
    });
  });

  describe('deveLancarExcecaoAoAtualizarInexistente', () => {
    it('deve lançar NotFoundException quando UUID inexistente', async () => {
      // Arrange
      (service['incotermRepository'] as any).findOneBy.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.atualizar('inexistente', { code: 'CIF' } as any),
      ).rejects.toThrow('NotFoundException');
    });
  });

  describe('devePermitirManterOProprioCode', () => {
    it('deve permitir manter o próprio code durante atualização', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';

      const incotermExistente = {
        ...criarIncoterm(),
        id: uuid,
      };

      const dto = {
        code: 'FOB',
      } as any;

      (service['incotermRepository'] as any).findOneBy.mockResolvedValue(
        incotermExistente,
      );

      (service['incotermRepository'] as any).save.mockResolvedValue(
        incotermExistente,
      );

      // Act
      const resultado = await service.atualizar(uuid, dto);

      // Assert
      expect(resultado).toEqual(
        expect.objectContaining({
          id: uuid,
          code: 'FOB',
        }),
      );

      expect(
        (service['incotermRepository'] as any).existsBy,
      ).not.toHaveBeenCalled();

      expect((service['incotermRepository'] as any).save).toHaveBeenCalled();
    });
  });

  describe('deveLancarExcecaoAoUsarCodeDeOutroRegistro', () => {
    it('deve lançar ConflictException quando code pertencer a outro registro', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const dto = { code: 'OUTRO_CODE' } as any;

      (service['incotermRepository'] as any).existsBy.mockResolvedValue(true);
      (service['incotermRepository'] as any).findOneBy.mockResolvedValue(
        criarIncoterm(),
      );

      // Act & Assert
      await expect(service.atualizar(uuid, dto)).rejects.toThrow(
        'ConflictException',
      );
    });
  });

  describe('devePreservarCamposNaoInformados', () => {
    it('deve preservar campos não informados no request', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const dto = { code: 'NEW_CODE' } as any;
      const incotermExistente = criarIncoterm();
      const incotermAtualizado = {
        ...incotermExistente,
        code: 'NEW_CODE',
      };
      (service['incotermRepository'] as any).findOneBy.mockResolvedValue(
        incotermExistente,
      );
      (service['incotermRepository'] as any).save.mockResolvedValue(
        incotermAtualizado,
      );

      // Act
      const result = await service.atualizar(uuid, dto);

      // Assert
      expect(result.code).toBe('NEW_CODE');
      expect(result.description).toBe(incotermExistente.description);
      expect(result.category).toBe(incotermExistente.category);
    });
  });
});

/* ---------- CENÁRIOS DE DELEÇÃO ---------- */

describe('Deletar incoterm', () => {
  describe('deveDeletarIncotermComSucesso', () => {
    it('deletar incoterm existente', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      (service['incotermRepository'] as any).findOneBy.mockResolvedValue(
        criarIncoterm(),
      );
      (service['incotermRepository'] as any).remove.mockResolvedValue(undefined);

      // Act
      await service.deletar(uuid);

      // Assert
      expect((service['incotermRepository'] as any).remove).toHaveBeenCalledWith(
        expect.objectContaining({
          id: uuid,
          code: 'FOB',
        }),
      );
    });
  });

  describe('deveLancarExcecaoAoDeletarInexistente', () => {
    it('deve lançar NotFoundException quando UUID inexistente', async () => {
      // Arrange
      (service['incotermRepository'] as any).findOneBy.mockResolvedValue(null);

      // Act & Assert
      await expect(service.deletar('inexistente')).rejects.toThrow(
        'NotFoundException',
      );
    });
  });

  describe('deveLancarExcecaoQuandoPossuiContractsRelacionados', () => {
    it('deve traduzir violação de chave estrangeira para ConflictException', async () => {
      // Arrange
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      const pgError = {
        code: '23503',
        detail: 'Violation of foreign key constraint',
      };
      (service['incotermRepository'] as any).findOneBy.mockResolvedValue(
        criarIncoterm(),
      );
      (service['incotermRepository'] as any).remove.mockRejectedValue(pgError);

      // Act & Assert
      await expect(service.deletar(uuid)).rejects.toThrow('ConflictException');
    });
  });
});

/* ---------- CENÁRIOS DE ERRO INESPERADO ---------- */

describe('Propagar erro inesperado do repository', () => {
  it('deve propagar erro inesperado do repository', async () => {
    // Arrange
    const uuid = '550e8400-e29b-41d4-a716-446655440000';
    const unexpectedError = new Error('Unexpected database error');
    (service['incotermRepository'] as any).findOneBy.mockResolvedValue(
      criarIncoterm(),
    );
    (service['incotermRepository'] as any).remove.mockRejectedValue(
      unexpectedError,
    );

    // Act & Assert
    await expect(service.deletar(uuid)).rejects.toThrow(
      'Unexpected database error',
    );
  });
});