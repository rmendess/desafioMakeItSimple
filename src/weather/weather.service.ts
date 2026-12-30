import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import type { z } from 'zod';
import { forecastSchema, geocodingSchema } from './weather.schemas.js';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const TIMEOUT_MS = 5000;

export interface Weather {
  city: string;
  state: string | null;
  country: string | null;
  latitude: number;
  longitude: number;
  temperatureC: number;
  humidityPercent: number;
  windSpeedKmh: number;
  observedAt: Date;
}

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);

  async getByCity(city: string): Promise<Weather> {
    const { results } = await this.request(
      GEOCODING_URL,
      { name: city, count: '1', language: 'pt' },
      geocodingSchema,
    );
    const place = results[0];
    if (!place) throw new NotFoundException('Cidade não encontrada');

    const { current } = await this.request(
      FORECAST_URL,
      {
        latitude: String(place.latitude),
        longitude: String(place.longitude),
        current: 'temperature_2m,relative_humidity_2m,wind_speed_10m',
        timeformat: 'unixtime',
      },
      forecastSchema,
    );

    return {
      city: place.name,
      state: place.admin1 ?? null,
      country: place.country ?? null,
      latitude: place.latitude,
      longitude: place.longitude,
      temperatureC: current.temperature_2m,
      humidityPercent: current.relative_humidity_2m,
      windSpeedKmh: current.wind_speed_10m,
      observedAt: new Date(current.time * 1000),
    };
  }

  private async request<T extends z.ZodType>(
    baseUrl: string,
    params: Record<string, string>,
    schema: T,
  ): Promise<z.infer<T>> {
    try {
      const url = `${baseUrl}?${new URLSearchParams(params)}`;
      const response = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`status ${response.status}`);
      return schema.parse(await response.json());
    } catch (error) {
      this.logger.error(`Falha na Open-Meteo: ${String(error)}`);
      throw new InternalServerErrorException('Erro ao consultar o clima');
    }
  }
}
