import { Controller, Get, type INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import type { Model } from 'mongoose';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { CurrentUserId } from '../src/auth/current-user-id.decorator.js';
import { User } from '../src/users/user.schema.js';

@Controller('protected')
class ProtectedController {
  @Get()
  whoAmI(@CurrentUserId() userId: string) {
    return { userId };
  }
}

describe('Autenticação', () => {
  let app: INestApplication<App>;
  let users: Model<User>;
  let jwt: JwtService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [ProtectedController],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    users = app.get(getModelToken(User.name));
    jwt = app.get(JwtService, { strict: false });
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
  const login = (body: object) =>
    request(app.getHttpServer()).post('/auth/login').send(body);
  const getProtected = (authorization?: string) => {
    const req = request(app.getHttpServer()).get('/protected');
    return authorization ? req.set('Authorization', authorization) : req;
  };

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

  describe('POST /auth/login', () => {
    it('devolve um token de 1 hora só com o id do usuário', async () => {
      const { body: user } = await register(ana);
      const { body } = await login(ana).expect(200);
      const payload = jwt.decode(body.accessToken);
      expect(payload).toEqual({
        sub: user.id,
        iat: expect.any(Number),
        exp: payload.iat + 3600,
      });
    });

    it('responde igual para senha errada e e-mail desconhecido', async () => {
      await register(ana);
      const wrong = await login({ ...ana, password: 'errada' }).expect(401);
      const unknown = await login({ ...ana, email: 'x@example.com' }).expect(
        401,
      );
      expect(wrong.body).toEqual(unknown.body);
    });

    it('responde 400 quando faltam dados', async () => {
      await login({}).expect(400);
    });
  });

  describe('rotas protegidas', () => {
    it('aceita um token válido e identifica o usuário', async () => {
      const { body: user } = await register(ana);
      const { body } = await login(ana);
      const response = await getProtected(`Bearer ${body.accessToken}`).expect(
        200,
      );
      expect(response.body).toEqual({ userId: user.id });
    });

    it('responde 401 sem token ou com outro esquema', async () => {
      await getProtected().expect(401);
      await getProtected('Basic abc').expect(401);
      await getProtected('Bearer').expect(401);
    });

    it('responde 401 para token expirado', async () => {
      const token = await jwt.signAsync({ sub: '1' }, { expiresIn: -1 });
      await getProtected(`Bearer ${token}`).expect(401);
    });

    it('responde 401 para token assinado com outro segredo', async () => {
      const token = await jwt.signAsync({ sub: '1' }, { secret: 'outro' });
      await getProtected(`Bearer ${token}`).expect(401);
    });

    it('responde 401 quando o conteúdo do token é alterado', async () => {
      const token = await jwt.signAsync({ sub: 'ana' });
      const [header, , signature] = token.split('.');
      const forged = Buffer.from(
        JSON.stringify({ sub: 'bruno', exp: 9999999999 }),
      ).toString('base64url');
      await getProtected(`Bearer ${header}.${forged}.${signature}`).expect(401);
    });
  });
});
