import { Body, Controller, Post } from '@nestjs/common';
import type { PublicUser } from '../users/users.repository.js';
import { type RegisterInput, registerSchema } from './auth.schemas.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(
    @Body({ schema: registerSchema }) body: RegisterInput,
  ): Promise<PublicUser> {
    return this.auth.register(body);
  }
}
