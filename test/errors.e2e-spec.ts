import { Controller, Get, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { Public } from '../src/auth/public.decorator.js';

@Public()
@Controller('broken')
class BrokenController {
  @Get()
  fail() {
    throw new Error('senha do banco: 1234');
  }
}

describe('Formato dos erros', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [BrokenController],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useLogger(false);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  const http = () => request(app.getHttpServer());

  it('junta os problemas de validação em um texto', async () => {
    const response = await http()
      .post('/auth/register')
      .send({ email: 'ana', password: '123' })
      .expect(400);
    expect(response.body).toEqual({
      error:
        'Informe um e-mail válido, como nome@exemplo.com. A senha deve ter pelo menos 8 caracteres',
    });
  });

  it('responde 401 no formato padrão', async () => {
    const response = await http().get('/records').expect(401);
    expect(response.body).toEqual({ error: 'Token não informado' });
  });

  it('responde 404 no formato padrão para rota inexistente', async () => {
    const response = await http().get('/nada').expect(404);
    expect(response.body).toEqual({ error: expect.any(String) });
  });

  it('responde 400 para JSON malformado', async () => {
    const response = await http()
      .post('/auth/login')
      .set('Content-Type', 'application/json')
      .send('{ quebrado')
      .expect(400);
    expect(response.body).toEqual({ error: expect.any(String) });
  });

  it('responde 413 para corpo muito grande', async () => {
    const response = await http()
      .post('/auth/login')
      .send({ email: 'a'.repeat(200_000) })
      .expect(413);
    expect(response.body).toEqual({ error: expect.any(String) });
  });

  it('não expõe detalhes de um erro inesperado', async () => {
    const response = await http().get('/broken').expect(500);
    expect(response.body).toEqual({ error: 'Erro interno do servidor' });
  });
});
