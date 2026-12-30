import { envSchema } from './env.schema.js';

describe('envSchema', () => {
  it('usa a porta 3000 quando PORT não é informada', () => {
    expect(envSchema.parse({}).PORT).toBe(3000);
  });

  it('converte PORT de texto para número', () => {
    expect(envSchema.parse({ PORT: '8080' }).PORT).toBe(8080);
  });

  it('rejeita uma porta inválida', () => {
    expect(envSchema.safeParse({ PORT: 'abc' }).success).toBe(false);
  });
});
