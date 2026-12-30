import { z } from 'zod';

const email = z
  .string('Informe o e-mail')
  .trim()
  .toLowerCase()
  .pipe(z.email('Informe um e-mail válido, como nome@exemplo.com'));

export const registerSchema = z.object({
  email,
  password: z
    .string('Informe a senha')
    .min(8, 'A senha deve ter pelo menos 8 caracteres')
    .max(128, 'A senha deve ter no máximo 128 caracteres'),
});

export const loginSchema = z.object({
  email,
  password: z
    .string('Informe a senha')
    .min(1, 'Informe a senha')
    .max(128, 'A senha deve ter no máximo 128 caracteres'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
