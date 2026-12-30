import { envSchema } from './env.schema.js';

const valid = {
  MONGODB_URI: 'mongodb://127.0.0.1:27017/test',
};

describe('envSchema', () => {
  it('aplica os valores padrão', () => {
    expect(envSchema.parse(valid)).toMatchObject({
      PORT: 3000,
    });
  });

  it('converte PORT de texto para número', () => {
    expect(envSchema.parse({ ...valid, PORT: '8080' }).PORT).toBe(8080);
  });

  it.each([
    ['PORT inválida', { PORT: 'abc' }],
    ['MONGODB_URI ausente', { MONGODB_URI: undefined }],
    ['MONGODB_URI de outro banco', { MONGODB_URI: 'postgres://localhost/x' }],
  ])('rejeita %s', (_caso, change) => {
    expect(envSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });
});
