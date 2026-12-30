import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { PublicUser } from '../users/users.repository.js';
import {
  type LoginInput,
  loginSchema,
  type RegisterInput,
  registerSchema,
} from './auth.schemas.js';
import { AuthService, type LoginResult } from './auth.service.js';
import { Public } from './public.decorator.js';

@ApiTags('Autenticação')
@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Cadastra um usuário' })
  @ApiResponse({ status: 201, description: 'Usuário criado' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 409, description: 'E-mail já cadastrado' })
  register(
    @Body({ schema: registerSchema }) body: RegisterInput,
  ): Promise<PublicUser> {
    return this.auth.register(body);
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Devolve um token válido por 1 hora' })
  @ApiResponse({ status: 200, description: 'Token gerado' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  @ApiResponse({ status: 401, description: 'E-mail ou senha inválidos' })
  login(@Body({ schema: loginSchema }) body: LoginInput): Promise<LoginResult> {
    return this.auth.login(body);
  }
}
