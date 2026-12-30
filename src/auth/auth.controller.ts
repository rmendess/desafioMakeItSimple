import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import type { PublicUser } from '../users/users.repository.js';
import {
  type LoginInput,
  loginSchema,
  type RegisterInput,
  registerSchema,
} from './auth.schemas.js';
import { AuthService, type LoginResult } from './auth.service.js';
import { Public } from './public.decorator.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(
    @Body({ schema: registerSchema }) body: RegisterInput,
  ): Promise<PublicUser> {
    return this.auth.register(body);
  }

  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: loginSchema }) body: LoginInput): Promise<LoginResult> {
    return this.auth.login(body);
  }
}
