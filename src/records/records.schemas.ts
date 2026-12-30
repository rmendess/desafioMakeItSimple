import { z } from 'zod';

export const recordIdSchema = z
  .string()
  .regex(/^[0-9a-f]{24}$/i, 'Id de registro inválido');
