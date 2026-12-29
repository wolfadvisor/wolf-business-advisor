import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import request = require('supertest');

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';

import { IncotermsController } from '../../../src/modules/incoterms/incoterms.controller';
import { IncotermsService } from '../../../src/modules/incoterms/incoterms.service';
import { IncotermEntity } from '../../../src/database/entities/incoterm.entity';

describe('Incoterms (e2e)', () => {
  let app: INestApplication;

  type MockIncotermRepository = {
    find: jest.Mock<Repository<IncotermEntity>['find']>;
    findOneBy: jest.Mock<Repository<IncotermEntity>['findOneBy']>;
    existsBy: jest.Mock<Repository<IncotermEntity>['existsBy']>;
    create: jest.Mock<Repository<IncotermEntity>['create']>;
    save: jest.Mock<Repository<IncotermEntity>['save']>;
    remove: jest.Mock<Repository<IncotermEntity>['remove']>;
  };

  const mockIncotermRepository = (): MockIncotermRepository => ({
    find: jest.fn<Repository<IncotermEntity>['find']>(),
    findOneBy: jest.fn<Repository<IncotermEntity>['findOneBy']>(),
    existsBy: jest.fn<Repository<IncotermEntity>['existsBy']>(),
    create: jest.fn<Repository<IncotermEntity>['create']>(),
    save: jest.fn<Repository<IncotermEntity>['save']>(),
    remove: jest.fn<Repository<IncotermEntity>['remove']>(),
  });

  const mockCustomLogger = {
    registrar: jest.fn(),
  };

  let incotermRepository: MockIncotermRepository;

  beforeEach(async () => {
    incotermRepository = mockIncotermRepository();

    const moduleFixture = await Test.createTestingModule({
      controllers: [IncotermsController],
      providers: [
        IncotermsService,
        {
          provide: getRepositoryToken(IncotermEntity),
          useValue: incotermRepository,
        },
        {
          provide: 'CustomLogger',
          useValue: mockCustomLogger,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');

    await app.init();
  });

  afterEach(async () => {
    await app?.close();
  });

  it('GET /api/incoterms deve retornar lista de incoterms', async () => {
    incotermRepository.find.mockResolvedValue([]);

    await request(app.getHttpServer())
      .get('/api/incoterms')
      .expect(200)
      .expect([]);
  });
});
