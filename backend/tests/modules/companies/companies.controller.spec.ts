import { Test } from '@nestjs/testing';
import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CompaniesService } from '../../../src/modules/companies/companies.service';
import { CompanyEntity } from '../../../src/database/entities/CompanyEntity';
import { CreateCompanyDto } from '../../../src/modules/companies/dto/create-company.dto';
import { CompaniesModule } from '../../../src/modules/companies/companies.module';
import {
  jest,
  beforeAll,
  afterAll,
  describe,
  it,
  expect,
  beforeEach,
} from '@jest/globals';

const mockCompanyRepository = () => ({
  find: jest.fn(),
  findOneBy: jest.fn(),
  existsBy: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
  delete: jest.fn(),
});

let app: INestApplication;

beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [CompaniesModule],
    providers: [
      CompaniesService,
      {
        provide: getRepositoryToken(CompanyEntity),
        useValue: mockCompanyRepository(),
      },
    ],
  }).compile();

  app = module.createNestApplication();
  app.enableCors();
  await app.init();
});

afterAll(async () => {
  await app.close();
});

beforeEach(() => {
  // No-op
});

const uuidValido = '550e8400-e29b-41d4-a716-446655440000';

const dtoEmpresa: CreateCompanyDto = {
  name: 'Nova Empresa',
  address: 'Endereço novo',
  country: 'Brasil',
  companyRegistrationNumber: '87654321',
  taxNumber: '123456789',
  email: 'novo@empresa.com',
  phone: '+5511987654321',
};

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
        .send({ name: 'Teste', __proto__: 'fake' })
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
      await request(app.getHttpServer())
        .get('/companies/inexistente')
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
      await request(app.getHttpServer())
        .patch('/companies/inexistente')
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
        .send({ __proto__: 'fake' })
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
      await request(app.getHttpServer())
        .delete('/companies/inexistente')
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
