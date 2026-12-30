import { getModelToken, MongooseModule } from '@nestjs/mongoose';
import { Test, type TestingModule } from '@nestjs/testing';
import type { Model } from 'mongoose';
import { User } from '../src/users/user.schema.js';
import { UsersModule } from '../src/users/users.module.js';
import {
  EmailAlreadyInUseError,
  UsersRepository,
} from '../src/users/users.repository.js';

const TEST_URI = 'mongodb://127.0.0.1:27017/weather_records_test';

describe('UsersRepository', () => {
  let moduleRef: TestingModule;
  let repository: UsersRepository;
  let model: Model<User>;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(TEST_URI, {
          serverSelectionTimeoutMS: 3000,
          retryAttempts: 0,
        }),
        UsersModule,
      ],
    }).compile();
    repository = moduleRef.get(UsersRepository);
    model = moduleRef.get(getModelToken(User.name));
    await model.init();
  });

  beforeEach(async () => {
    await model.deleteMany({});
  });

  afterAll(async () => {
    await moduleRef?.close();
  });

  it('cria o usuário sem devolver o hash', async () => {
    const user = await repository.create('ana@example.com', 'hash');
    expect(user).toEqual({
      id: expect.any(String),
      email: 'ana@example.com',
      createdAt: expect.any(Date),
    });
  });

  it('não traz o hash em uma consulta comum', async () => {
    await repository.create('ana@example.com', 'hash');
    const user = await model.findOne({ email: 'ana@example.com' });
    expect(user?.passwordHash).toBeUndefined();
  });

  it('encontra as credenciais sem diferenciar maiúsculas', async () => {
    await repository.create('Ana@Example.com', 'hash');
    const found = await repository.findCredentialsByEmail('ANA@example.com');
    expect(found).toMatchObject({
      email: 'ana@example.com',
      passwordHash: 'hash',
    });
  });

  it('devolve null para um e-mail desconhecido', async () => {
    expect(await repository.findCredentialsByEmail('x@example.com')).toBeNull();
  });

  it('aceita só um entre cadastros simultâneos do mesmo e-mail', async () => {
    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () =>
        repository.create('ana@example.com', 'hash'),
      ),
    );
    const rejected = results.filter((r) => r.status === 'rejected');
    expect(rejected).toHaveLength(4);
    for (const r of rejected) {
      expect(r.reason).toBeInstanceOf(EmailAlreadyInUseError);
    }
    expect(await model.countDocuments()).toBe(1);
  });
});
