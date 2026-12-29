import { Test } from '@nestjs/testing';
import request = require('supertest');

import {
  INestApplication,
  ValidationPipe,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { useContainer } from 'class-validator';

import {
  jest,
  beforeAll,
  afterAll,
  describe,
  it,
  expect,
  beforeEach,
} from '@jest/globals';

import { CompaniesController } from '../../../src/modules/companies/companies.controller';
import { CompaniesService } from '../../../src/modules/companies/companies.service';
import { EmailEhUnicoValidator } from '../../../src/resources/dto/email-eh-unico.validator';
import { CreateCompanyDto } from 'src/modules/companies/dto/create-company.dto';

const uuidValido = '550e8400-e29b-41d4-a716-446655440000';
const uuidInexistente = '650e8400-e29b-41d4-a716-446655440001';

const dtoEmpresa: CreateCompanyDto = {
  name: 'Nova Empresa',
  address: 'Endereço novo',
  country: 'Brasil',
  companyRegistrationNumber: '87654321',
  taxNumber: '123456789',
  email: 'novo@empresa.com',
  phone: '+5511987654321',
};

const empresaPadrao = {
  id: uuidValido,
  name: 'Empresa Teste',
  address: 'Endereço teste',
  country: 'Brasil',
  companyRegistrationNumber: '12345678',
  taxNumber: '123456789',
  email: 'teste@empresa.com',
  phone: '+5511999999999',
};

// Simulação do CompaniesService
const companiesServiceMock = {
  criar: jest.fn<(...args: any[]) => Promise<any>>(),

  listar: jest.fn<(...args: any[]) => Promise<any>>(),

  buscarPorId: jest.fn<(...args: any[]) => Promise<any>>(),

  atualizar: jest.fn<(...args: any[]) => Promise<any>>(),

  deletar: jest.fn<(...args: any[]) => Promise<any>>(),
};

// Simulação do validador que normalmente depende do DataSource
const emailEhUnicoValidatorMock = {
  validate: jest
    .fn<(...args: any[]) => Promise<boolean>>()
    .mockResolvedValue(true),

  defaultMessage: jest.fn(
    () => 'Já existe uma empresa cadastrada com este e-mail',
  ),
};

let app: INestApplication;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({
    controllers: [CompaniesController],

    providers: [
      {
        provide: CompaniesService,
        useValue: companiesServiceMock,
      },
      {
        provide: EmailEhUnicoValidator,
        useValue: emailEhUnicoValidatorMock,
      },
    ],
  }).compile();

  // Permite que o class-validator utilize o provider simulado
  useContainer(moduleRef, {
    fallbackOnErrors: true,
  });

  app = moduleRef.createNestApplication();

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableCors();

  await app.init();
});

afterAll(async () => {
  if (app) {
    await app.close();
  }
});

beforeEach(() => {
  jest.clearAllMocks();

  companiesServiceMock.criar.mockImplementation(
    async (dto: CreateCompanyDto) => ({
      ...empresaPadrao,
      ...dto,
      id: uuidValido,
    }),
  );

  companiesServiceMock.listar.mockResolvedValue([]);

  companiesServiceMock.buscarPorId.mockResolvedValue({
    ...empresaPadrao,
  });

  companiesServiceMock.atualizar.mockImplementation(
    async (_id: string, dto: Partial<CreateCompanyDto>) => ({
      ...empresaPadrao,
      ...dto,
    }),
  );

  companiesServiceMock.deletar.mockResolvedValue(undefined);

  emailEhUnicoValidatorMock.validate.mockResolvedValue(true);
});

describe('Companies Controller - E2E', () => {
  describe('POST /companies', () => {
    it('deveCriarEmpresaComStatus201', async () => {
      const result = await request(app.getHttpServer())
        .post('/companies')
        .send(dtoEmpresa)
        .expect(201);

      expect(result.body).toHaveProperty('id');
      expect(result.body.name).toBe('Nova Empresa');
      expect(result.body.email).toBe('novo@empresa.com');
    });

    it('deveRetornar409QuandoEmailDuplicado', async () => {
      companiesServiceMock.criar
        .mockResolvedValueOnce({
          ...empresaPadrao,
          email: 'teste@empresa.com',
        })
        .mockRejectedValueOnce(
          new ConflictException('Já existe uma empresa com este e-mail'),
        );
      await request(app.getHttpServer())
        .post('/companies')
        .send({ ...dtoEmpresa, email: 'teste@empresa.com' })
        .expect(201);

      await request(app.getHttpServer())
        .post('/companies')
        .send({ ...dtoEmpresa, email: 'teste@empresa.com' })
        .expect(409);
    });

    it('deveRetornar400QuandoNomeNãoForInformado', async () => {
      await request(app.getHttpServer())
        .post('/companies')
        .send({ email: 'test@test.com' })
        .expect(400);
    });

    it('deveRetornar400QuandoNomeUltrapassar150Caracteres', async () => {
      const nomeLongo = 'A'.repeat(151);
      await request(app.getHttpServer())
        .post('/companies')
        .send({ name: nomeLongo, email: 'test@test.com' })
        .expect(400);
    });

    it('deveCriarEmpresaSemEmail', async () => {
      const result = await request(app.getHttpServer())
        .post('/companies')
        .send({ name: 'Empresa Sem Email' })
        .expect(201);

      expect(result.body.email).toBeUndefined();
    });

    it('deveRetornar400QuandoEmailForInvalido', async () => {
      await request(app.getHttpServer())
        .post('/companies')
        .send({ name: 'Teste', email: 'nao-e-email' })
        .expect(400);
    });

    it('deveRetornar400QuandoExistirPropriedadeNaoPermitida', async () => {
      await request(app.getHttpServer())
        .post('/companies')
        .send({ name: 'Teste', extras: 'fake' })
        .expect(400);
    });
  });

  describe('GET /companies', () => {
    it('deveListarEmpresasComStatus200', async () => {
      const result = await request(app.getHttpServer())
        .get('/companies')
        .expect(200);

      expect(result.body).toBeInstanceOf(Array);
    });

    it('deveRetornarArrayVazioQuandoNaoExistiremEmpresas', async () => {
      const result = await request(app.getHttpServer())
        .get('/companies')
        .expect(200);

      expect(result.body).toEqual([]);
    });
  });

  describe('GET /companies/:id', () => {
    it('deveBuscarEmpresaComStatus200', async () => {
      const result = await request(app.getHttpServer())
        .get(`/companies/${uuidValido}`)
        .expect(200);

      expect(result.body.id).toBe(uuidValido);
      expect(result.body.name).toBe('Empresa Teste');
    });

    it('deveRetornar404QuandoEmpresaNãoExistir', async () => {
      companiesServiceMock.buscarPorId.mockRejectedValueOnce(
        new NotFoundException('Empresa não encontrada'),
      );

      await request(app.getHttpServer())
        .get(`/companies/${uuidInexistente}`)
        .expect(404);
    });

    it('deveRetornar400QuandoUUIDForInvalido', async () => {
      await request(app.getHttpServer()).get('/companies/not-uuid').expect(400);
    });
  });

  describe('PATCH /companies/:id', () => {
    it('deveAtualizarEmpresaComStatus200', async () => {
      const result = await request(app.getHttpServer())
        .patch(`/companies/${uuidValido}`)
        .send({ name: 'Nome Atualizado' })
        .expect(200);

      expect(result.body.name).toBe('Nome Atualizado');
    });

    it('deveRetornar404QuandoEmpresaNãoExistir', async () => {
      companiesServiceMock.atualizar.mockRejectedValueOnce(
        new NotFoundException('Empresa não encontrada'),
      );

      await request(app.getHttpServer())
        .patch(`/companies/${uuidInexistente}`)
        .send({ name: 'Teste' })
        .expect(404);
    });

    it('devePermitirManterOProprioEmail', async () => {
      const result = await request(app.getHttpServer())
        .patch(`/companies/${uuidValido}`)
        .send({ email: 'teste@empresa.com' })
        .expect(200);

      expect(result.body.email).toBe('teste@empresa.com');
    });

    it('deveRetornar409QuandoEmailPertencerAOutraEmpresa', async () => {
      companiesServiceMock.atualizar.mockRejectedValueOnce(
        new ConflictException('E-mail já pertence a outra empresa'),
      );

      await request(app.getHttpServer())
        .patch(`/companies/${uuidValido}`)
        .send({ email: 'outro@diferente.com' })
        .expect(409);
    });

    it('deveAtualizarSomenteCamposEnviados', async () => {
      const result = await request(app.getHttpServer())
        .patch(`/companies/${uuidValido}`)
        .send({ phone: '+5511999999999' })
        .expect(200);

      expect(result.body.phone).toBe('+5511999999999');
      expect(result.body.name).toBe('Empresa Teste');
    });

    it('deveRetornar400QuandoEmailForInvalido', async () => {
      await request(app.getHttpServer())
        .patch(`/companies/${uuidValido}`)
        .send({ email: 'invalido' })
        .expect(400);
    });

    it('deveRetornar400QuandoExistirPropriedadeNaoPermitida', async () => {
      await request(app.getHttpServer())
        .patch(`/companies/${uuidValido}`)
        .send({ extra: 'fake' })
        .expect(400);
    });
  });

  describe('DELETE /companies/:id', () => {
    it('deveDeletarEmpresaComStatus204', async () => {
      const result = await request(app.getHttpServer())
        .delete(`/companies/${uuidValido}`)
        .expect(204);

      expect(result.body).toBeDefined();
    });

    it('deveRetornar404QuandoEmpresaNãoExistir', async () => {
      companiesServiceMock.deletar.mockRejectedValueOnce(
        new NotFoundException('Empresa não encontrada'),
      );

      await request(app.getHttpServer())
        .delete(`/companies/${uuidInexistente}`)
        .expect(404);
    });

    it('deveRetornar400QuandoUUIDForInvalido', async () => {
      await request(app.getHttpServer())
        .delete('/companies/invalid-uuid')
        .expect(400);
    });

    it('deveExcluirEmpresaCriada', async () => {
      const createResult = await request(app.getHttpServer())
        .post('/companies')
        .send({ name: 'Empresa Para Excluir', email: 'teste@excluir.com' });

      const uuid = createResult.body.id;

      await request(app.getHttpServer())
        .delete(`/companies/${uuid}`)
        .expect(204);
    });
  });
});
