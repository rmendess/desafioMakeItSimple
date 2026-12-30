import { z } from 'zod';

export const cityInputSchema = z.object({
  city: z
    .string('Informe a cidade')
    .trim()
    .min(2, 'A cidade deve ter pelo menos 2 letras')
    .max(100, 'A cidade deve ter no máximo 100 letras'),
});

export type CityInput = z.infer<typeof cityInputSchema>;

export const geocodingSchema = z.object({
  results: z
    .array(
      z.object({
        name: z.string(),
        admin1: z.string().optional(),
        country: z.string().optional(),
        latitude: z.number(),
        longitude: z.number(),
      }),
    )
    .default([]),
});

export const forecastSchema = z.object({
  current: z.object({
    time: z.number(),
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    wind_speed_10m: z.number(),
  }),
});
