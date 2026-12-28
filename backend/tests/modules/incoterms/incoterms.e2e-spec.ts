import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';

import { afterEach, beforeEach, jest } from '@jest/globals';
import { getRepositoryToken } from '@nestjs/typeorm';

import { IncotermsModule } from 'src/modules/incoterms/incoterms.module';
import { IncotermEntity } from 'src/database/entities/incoterm.entity';

let app: INestApplication;

const mockIncotermRepository = () => ({
  find: jest.fn(),
  findOneBy: jest.fn(),
  existsBy: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
});

type MockIncotermRepository = ReturnType<typeof mockIncotermRepository>;

let incotermRepository: MockIncotermRepository;

beforeEach(async () => {
  incotermRepository = mockIncotermRepository();

  const moduleFixture = await Test.createTestingModule({
    imports: [IncotermsModule],
  })
    .overrideProvider(getRepositoryToken(IncotermEntity))
    .useValue(incotermRepository)
    .compile();

  app = moduleFixture.createNestApplication();

  // O prefixo deve corresponder à configuração usada na aplicação.
  app.setGlobalPrefix('api');

  await app.init();
});

afterEach(async () => {
  await app.close();
});
