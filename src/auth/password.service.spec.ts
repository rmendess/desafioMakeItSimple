import { PasswordService } from './password.service.js';

describe('PasswordService', () => {
  const passwords = new PasswordService();

  it('gera um hash Argon2id que não contém a senha', async () => {
    const hash = await passwords.hash('recife123');
    expect(hash).toMatch(/^\$argon2id\$/);
    expect(hash).not.toContain('recife123');
  });

  it('gera hashes diferentes para a mesma senha, por causa do salt', async () => {
    const first = await passwords.hash('recife123');
    const second = await passwords.hash('recife123');
    expect(first).not.toBe(second);
  });

  it('confere a senha certa e recusa a errada', async () => {
    const hash = await passwords.hash('recife123');
    expect(await passwords.verify(hash, 'recife123')).toBe(true);
    expect(await passwords.verify(hash, 'recife124')).toBe(false);
  });
});
