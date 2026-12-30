import { ConflictException, Injectable } from '@nestjs/common';
import {
  EmailAlreadyInUseError,
  type PublicUser,
  UsersRepository,
} from '../users/users.repository.js';
import type { RegisterInput } from './auth.schemas.js';
import { PasswordService } from './password.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly passwords: PasswordService,
  ) {}

  async register({ email, password }: RegisterInput): Promise<PublicUser> {
    const passwordHash = await this.passwords.hash(password);
    try {
      return await this.users.create(email, passwordHash);
    } catch (error) {
      if (error instanceof EmailAlreadyInUseError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }
}
