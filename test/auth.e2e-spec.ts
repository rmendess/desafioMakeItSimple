import type { INestApplication } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import type { Model } from 'mongoose';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { User } from '../src/users/user.schema.js';

describe('Autenticação', () => {
  let app: INestApplication<App>;
  let users: Model<User>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    users = app.get(getModelToken(User.name));
    expect(users.db.name).toBe('weather_records_test');
    await users.init();
  });

  beforeEach(async () => {
    await users.deleteMany({});
  });

  afterAll(async () => {
    await app?.close();
  });

  const ana = { email: 'ana@example.com', password: 'recife123' };
  const register = (body: object) =>
    request(app.getHttpServer()).post('/auth/register').send(body);

  describe('POST /auth/register', () => {
    it('cria o usuário e não devolve senha nem hash', async () => {
      const response = await register({
        email: ' Ana@Example.com ',
        password: 'recife123',
      }).expect(201);
      expect(response.body).toEqual({
        id: expect.any(String),
        email: 'ana@example.com',
        createdAt: expect.any(String),
      });
    });

    it('salva no banco o hash, nunca a senha', async () => {
      await register(ana);
      const saved = await users.findOne().select('+passwordHash').lean();
      expect(saved?.passwordHash).toMatch(/^\$argon2id\$/);
      expect(JSON.stringify(saved)).not.toContain('recife123');
    });

    it('responde 409 para e-mail já cadastrado', async () => {
      await register(ana);
      await register({
        email: 'ANA@example.com',
        password: 'outra-senha',
      }).expect(409);
    });

    it.each([
      ['e-mail inválido', { email: 'ana', password: 'recife123' }],
      ['senha curta', { email: 'ana@example.com', password: '123' }],
      ['corpo vazio', {}],
      ['e-mail não textual', { email: { $ne: null }, password: 'recife123' }],
    ])('responde 400 para %s', async (_caso, body) => {
      await register(body).expect(400);
      expect(await users.countDocuments()).toBe(0);
    });
  });
});
