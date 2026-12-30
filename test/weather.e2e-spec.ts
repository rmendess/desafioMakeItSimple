import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

const recife = {
  name: 'Recife',
  admin1: 'Pernambuco',
  country: 'Brasil',
  latitude: -8.05,
  longitude: -34.88,
};
const current = {
  time: 1798504200,
  temperature_2m: 27.5,
  relative_humidity_2m: 74,
  wind_speed_10m: 10.9,
};

describe('GET /weather', () => {
  let app: INestApplication<App>;
  let token: string;
  const fetchMock = vi.fn<typeof fetch>();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useLogger(false);
    await app.init();
    token = await app
      .get(JwtService, { strict: false })
      .signAsync({ sub: 'ana' });
  });

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterAll(async () => {
    vi.unstubAllGlobals();
    await app?.close();
  });

  const getWeather = (city: string) =>
    request(app.getHttpServer())
      .get('/weather')
      .query({ city })
      .set('Authorization', `Bearer ${token}`);

  it('devolve o clima com os dados tratados', async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json({ results: [recife] }))
      .mockResolvedValueOnce(Response.json({ current }));

    const response = await getWeather('Recife').expect(200);

    expect(response.body).toEqual({
      city: 'Recife',
      state: 'Pernambuco',
      country: 'Brasil',
      latitude: -8.05,
      longitude: -34.88,
      temperatureC: 27.5,
      humidityPercent: 74,
      windSpeedKmh: 10.9,
      observedAt: new Date(1798504200 * 1000).toISOString(),
    });
  });

  it('responde 404 quando a cidade não existe', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({}));
    await getWeather('xyzqwk').expect(404);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('responde 500 quando a Open-Meteo falha', async () => {
    fetchMock.mockResolvedValueOnce(new Response('erro', { status: 503 }));
    await getWeather('Recife').expect(500);

    fetchMock.mockRejectedValueOnce(new TypeError('sem conexão'));
    await getWeather('Recife').expect(500);

    fetchMock.mockResolvedValueOnce(Response.json({ results: 'estranho' }));
    await getWeather('Recife').expect(500);
  });

  it('responde 400 sem cidade e 401 sem token', async () => {
    await getWeather(' ').expect(400);
    await request(app.getHttpServer()).get('/weather?city=Recife').expect(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
