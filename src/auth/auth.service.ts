import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  EmailAlreadyInUseError,
  type PublicUser,
  UsersRepository,
} from '../users/users.repository.js';
import type { LoginInput, RegisterInput } from './auth.schemas.js';
import type { TokenPayload } from './jwt-auth.guard.js';
import { PasswordService } from './password.service.js';

export interface LoginResult {
  accessToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly passwords: PasswordService,
    private readonly jwt: JwtService,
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

  async login({ email, password }: LoginInput): Promise<LoginResult> {
    const user = await this.users.findCredentialsByEmail(email);
    const valid =
      user !== null &&
      (await this.passwords.verify(user.passwordHash, password));
    if (!valid) {
      throw new UnauthorizedException('E-mail ou senha inválidos');
    }

    const payload: TokenPayload = { sub: user.id };
    return { accessToken: await this.jwt.signAsync(payload) };
  }
}
