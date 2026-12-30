import type { INestApplication } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { type Model, Types } from 'mongoose';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { WeatherRecord } from '../src/records/record.schema.js';
import { User } from '../src/users/user.schema.js';

describe('/records', () => {
  let app: INestApplication<App>;
  let users: Model<User>;
  let records: Model<WeatherRecord>;
  let ana: { id: string; token: string };
  let bruno: { id: string; token: string };

  const fakeOpenMeteo = async (input: string) => {
    const url = new URL(input);
    const name = url.searchParams.get('name');
    if (name === 'xyzqwk') return Response.json({});
    if (name) {
      return Response.json({ results: [{ name, latitude: 1, longitude: 2 }] });
    }
    return Response.json({
      current: {
        time: 1798504200,
        temperature_2m: 27.5,
        relative_humidity_2m: 74,
        wind_speed_10m: 10.9,
      },
    });
  };

  const signUp = async (email: string) => {
    const credentials = { email, password: 'recife123' };
    const http = request(app.getHttpServer());
    const user = await http.post('/auth/register').send(credentials);
    const login = await http.post('/auth/login').send(credentials);
    return { id: user.body.id, token: login.body.accessToken };
  };
  const save = (token: string, body: object) =>
    request(app.getHttpServer())
      .post('/records')
      .set('Authorization', `Bearer ${token}`)
      .send(body);
  const list = (token: string) =>
    request(app.getHttpServer())
      .get('/records')
      .set('Authorization', `Bearer ${token}`);
  const remove = (token: string, id: string) =>
    request(app.getHttpServer())
      .delete(`/records/${id}`)
      .set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    users = app.get(getModelToken(User.name), { strict: false });
    records = app.get(getModelToken(WeatherRecord.name), { strict: false });
    expect(users.db.name).toBe('weather_records_test');
    await Promise.all([users.init(), records.init()]);
  });

  beforeEach(async () => {
    vi.stubGlobal('fetch', vi.fn(fakeOpenMeteo));
    await Promise.all([users.deleteMany({}), records.deleteMany({})]);
    ana = await signUp('ana@example.com');
    bruno = await signUp('bruno@example.com');
  });

  afterAll(async () => {
    vi.unstubAllGlobals();
    await app?.close();
  });

  it('salva o clima vinculado ao usuário do token', async () => {
    const response = await save(ana.token, { city: 'Recife' }).expect(201);
    expect(response.body).toMatchObject({
      id: expect.any(String),
      city: 'Recife',
      temperatureC: 27.5,
      createdAt: expect.any(String),
    });
    const saved = await records.findById(response.body.id);
    expect(saved?.userId).toBeInstanceOf(Types.ObjectId);
    expect(String(saved?.userId)).toBe(ana.id);
  });

  it('ignora um userId enviado no corpo', async () => {
    await save(ana.token, { city: 'Recife', userId: bruno.id }).expect(201);
    expect((await list(bruno.token)).body).toEqual([]);
    expect((await list(ana.token)).body).toHaveLength(1);
  });

  it('lista só os registros do usuário, do mais novo ao mais antigo', async () => {
    await save(ana.token, { city: 'Recife' });
    await save(ana.token, { city: 'Olinda' });
    await save(bruno.token, { city: 'Natal' });

    const response = await list(ana.token).expect(200);
    expect(response.body.map((r: { city: string }) => r.city)).toEqual([
      'Olinda',
      'Recife',
    ]);
  });

  it('não salva nada quando a cidade não existe ou falta', async () => {
    await save(ana.token, { city: 'xyzqwk' }).expect(404);
    await save(ana.token, {}).expect(400);
    expect(await records.countDocuments()).toBe(0);
  });

  it('exclui um registro do próprio usuário', async () => {
    const { body } = await save(ana.token, { city: 'Recife' });
    await remove(ana.token, body.id).expect(204);
    expect((await list(ana.token)).body).toEqual([]);
    await remove(ana.token, body.id).expect(404);
  });

  it('não exclui o registro de outra pessoa', async () => {
    const { body } = await save(bruno.token, { city: 'Natal' });
    await remove(ana.token, body.id).expect(404);
    expect((await list(bruno.token)).body).toHaveLength(1);
  });

  it('responde 400 para um id inválido', async () => {
    await remove(ana.token, 'abc').expect(400);
  });

  it('exige token', async () => {
    const http = request(app.getHttpServer());
    await http.get('/records').expect(401);
    await http.delete('/records/6b33033f6f1936dcf5d47fb7').expect(401);
    await http.post('/records').send({ city: 'Recife' }).expect(401);
  });
});
