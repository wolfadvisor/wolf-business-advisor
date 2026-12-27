import { Test, INJECTOR_TOKEN } from '@nestjs/testing';
import { ExecutionContext, HttpStatus, INestApplication } from '@nestjs/common';
import { TestApplication } from '@nestjs/testing';
import * as request from 'supertest';
import { CompaniesController } from '../../../src/modules/companies/companies.controller';
import { CompaniesService } from '../../../src/modules/companies/companies.service';
import { CompanyEntity } from '../../../src/database/entities/CompanyEntity';
import { CreateCompanyDto } from '../../../src/modules/companies/dto/create-company.dto';
import { ResponseCompanyDto } from '../../../src/modules/companies/dto/response-company.dto';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyModule } from '../../../src/modules/companies/companies.module';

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
let service: CompaniesService;

beforeAll(async () => {
  const module = await Test.createTestingModule({
    imports: [CompanyModule],
    providers: [
      {
        provide: getRepositoryToken(CompanyEntity),
        useValue: mockCompanyRepository(),
      },
    ],
  }).compile();

  app = module.createNestApplication();
  app.enableCors();
  app.useGlobalPipes({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
  await app.init();
});

afterAll(async () => {
  await app.close();
});

beforeEach(() => {
  service = app.get(CompaniesService);
  jest.clearAllMocks();
});

const uuidValido = '550e8400-e29b-41d4-a716-446655440000';
const empresaMock = {
  id: uuidValido,
  name: 'Empresa Teste',
  address: 'Endereço',
  country: 'Brasil',
  companyRegistrationNumber: '12345678',
  taxNumber: '987654321',
  email: 'teste@empresa.com',
  phone: '+5511987654321',
  createdAt: new Date(),
};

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
  describe('POST /api/companies', () => {
    it('deveCriarEmpresaComStatus201', async () => {
      const result = await request(app.getHttpServer())
        .post('/api/companies')
        .send(dtoEmpresa)
        .expect(HttpStatus.CREATED);

      expect(result.body).toHaveProperty('id');
      expect(result.body.name).toBe('Nova Empresa');
      expect(result.body.email).toBe('novo@empresa.com');
    });

    it('deveRetornar409QuandoEmailDuplicado', async () => {
      // Primeiro cadastro
      await request(app.getHttpServer())
        .post('/api/companies')
        .send({ ...dtoEmpresa, email: 'teste@empresa.com' });

      // Segundo cadastro com mesmo e-mail
      await request(app.getHttpServer())
        .post('/api/companies')
        .send({ ...dtoEmpresa, email: 'teste@empresa.com' })
        .expect(HttpStatus.CONFLICT);
    });

    it('deveRetornar400QuandoNomeNãoForInformado', async () => {
      await request(app.getHttpServer())
        .post('/api/companies')
        .send({ email: 'test@test.com' })
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('deveRetornar400QuandoNomeUltrapassar150Caracteres', async () => {
      const nomeLongo = 'A'.repeat(151);
      await request(app.getHttpServer())
        .post('/api/companies')
        .send({ name: nomeLongo, email: 'test@test.com' })
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('deveCriarEmpresaSemEmail', async () => {
      const result = await request(app.getHttpServer())
        .post('/api/companies')
        .send({ name: 'Empresa Sem Email' })
        .expect(HttpStatus.CREATED);

      expect(result.body.email).toBeUndefined();
    });

    it('deveRetornar400QuandoEmailForInvalido', async () => {
      await request(app.getHttpServer())
        .post('/api/companies')
        .send({ name: 'Teste', email: 'nao-e-email' })
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('deveRetornar400QuandoExistirPropriedadeNaoPermitida', async () => {
      await request(app.getHttpServer())
        .post('/api/companies')
        .send({ name: 'Teste', __proto__: 'fake' })
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('GET /api/companies', () => {
    it('deveListarEmpresasComStatus200', async () => {
      const result = await request(app.getHttpServer())
        .get('/api/companies')
        .expect(HttpStatus.OK);

      expect(result.body).toBeInstanceOf(Array);
    });

    it('deveRetornarArrayVazioQuandoNaoExistiremEmpresas', async () => {
      const result = await request(app.getHttpServer())
        .get('/api/companies')
        .expect(HttpStatus.OK);

      expect(result.body).toEqual([]);
    });
  });

  describe('GET /api/companies/:id', () => {
    it('deveBuscarEmpresaComStatus200', async () => {
      const result = await request(app.getHttpServer())
        .get(`/api/companies/${uuidValido}`)
        .expect(HttpStatus.OK);

      expect(result.body.id).toBe(uuidValido);
      expect(result.body.name).toBe('Empresa Teste');
    });

    it('deveRetornar404QuandoEmpresaNãoExistir', async () => {
      await request(app.getHttpServer())
        .get('/api/companies/inexistente')
        .expect(HttpStatus.NOT_FOUND);
    });

    it('deveRetornar400QuandoUUIDForInvalido', async () => {
      await request(app.getHttpServer())
        .get('/api/companies/not-uuid')
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('PATCH /api/companies/:id', () => {
    it('deveAtualizarEmpresaComStatus200', async () => {
      const result = await request(app.getHttpServer())
        .patch(`/api/companies/${uuidValido}`)
        .send({ name: 'Nome Atualizado' })
        .expect(HttpStatus.OK);

      expect(result.body.name).toBe('Nome Atualizado');
    });

    it('deveRetornar404QuandoEmpresaNãoExistir', async () => {
      await request(app.getHttpServer())
        .patch('/api/companies/inexistente')
        .send({ name: 'Teste' })
        .expect(HttpStatus.NOT_FOUND);
    });

    it('devePermitirManterOProprioEmail', async () => {
      const result = await request(app.getHttpServer())
        .patch(`/api/companies/${uuidValido}`)
        .send({ email: 'teste@empresa.com' })
        .expect(HttpStatus.OK);

      expect(result.body.email).toBe('teste@empresa.com');
    });

    it('deveRetornar409QuandoEmailPertencerAOutraEmpresa', async () => {
      await request(app.getHttpServer())
        .patch(`/api/companies/${uuidValido}`)
        .send({ email: 'outro@diferente.com' })
        .expect(HttpStatus.CONFLICT);
    });

    it('deveAtualizarSomenteCamposEnviados', async () => {
      const result = await request(app.getHttpServer())
        .patch(`/api/companies/${uuidValido}`)
        .send({ phone: '+5511999999999' })
        .expect(HttpStatus.OK);

      expect(result.body.phone).toBe('+5511999999999');
      expect(result.body.name).toBe('Empresa Teste'); // nome mantido
    });

    it('deveRetornar400QuandoEmailForInvalido', async () => {
      await request(app.getHttpServer())
        .patch(`/api/companies/${uuidValido}`)
        .send({ email: 'invalido' })
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('deveRetornar400QuandoExistirPropriedadeNaoPermitida', async () => {
      await request(app.getHttpServer())
        .patch(`/api/companies/${uuidValido}`)
        .send({ __proto__: 'fake' })
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('DELETE /api/companies/:id', () => {
    it('deveDeletarEmpresaComStatus204', async () => {
      const result = await request(app.getHttpServer())
        .delete(`/api/companies/${uuidValido}`)
        .expect(HttpStatus.NO_CONTENT);

      expect(result.body).toBeDefined();
    });

    it('deveRetornar404QuandoEmpresaNãoExistir', async () => {
      await request(app.getHttpServer())
        .delete('/api/companies/inexistente')
        .expect(HttpStatus.NOT_FOUND);
    });

    it('deveRetornar400QuandoUUIDForInvalido', async () => {
      await request(app.getHttpServer())
        .delete('/api/companies/invalid-uuid')
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('deveRetornar409QuandoEmpresaPossuirRelacionamentos', async () => {
      // Criar empresa com dependência
      await request(app.getHttpServer())
        .post('/api/companies')
        .send({ name: 'Empresa Com Relacionamento', email: 'teste@fk.com' });

      // Tentar deletar com FK violada
      await request(app.getHttpServer())
        .delete(`/api/companies/${uuidValido}`)
        .expect(HttpStatus.CONFLICT);
    });
  });
});
