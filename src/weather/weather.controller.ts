import { Controller, Get, Query } from '@nestjs/common';
import { type CityInput, cityInputSchema } from './weather.schemas.js';
import { type Weather, WeatherService } from './weather.service.js';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weather: WeatherService) {}

  @Get()
  getByCity(
    @Query({ schema: cityInputSchema }) query: CityInput,
  ): Promise<Weather> {
    return this.weather.getByCity(query.city);
  }
}
