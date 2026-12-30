import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { type CityInput, cityInputSchema } from './weather.schemas.js';
import { type Weather, WeatherService } from './weather.service.js';

@ApiTags('Clima')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Token ausente ou inválido' })
@Controller('weather')
export class WeatherController {
  constructor(private readonly weather: WeatherService) {}

  @Get()
  @ApiOperation({ summary: 'Consulta o clima atual de uma cidade' })
  @ApiResponse({ status: 200, description: 'Clima atual' })
  @ApiResponse({ status: 400, description: 'Cidade não informada' })
  @ApiResponse({ status: 404, description: 'Cidade não encontrada' })
  getByCity(
    @Query({ schema: cityInputSchema }) query: CityInput,
  ): Promise<Weather> {
    return this.weather.getByCity(query.city);
  }
}
