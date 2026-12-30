import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGODB_URI: z
    .string()
    .regex(
      /^mongodb(\+srv)?:\/\//,
      'deve começar com mongodb:// ou mongodb+srv://',
    ),
});

export type Env = z.infer<typeof envSchema>;
