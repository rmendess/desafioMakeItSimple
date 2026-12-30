import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';
import { type CityInput, cityInputSchema } from '../weather/weather.schemas.js';
import type { SavedRecord } from './records.repository.js';
import { RecordsService } from './records.service.js';

@ApiTags('Histórico')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Token ausente ou inválido' })
@Controller('records')
export class RecordsController {
  constructor(private readonly records: RecordsService) {}

  @Post()
  @ApiOperation({ summary: 'Consulta o clima e salva no histórico' })
  @ApiResponse({ status: 201, description: 'Registro salvo' })
  @ApiResponse({ status: 400, description: 'Cidade não informada' })
  @ApiResponse({ status: 404, description: 'Cidade não encontrada' })
  create(
    @CurrentUserId() userId: string,
    @Body({ schema: cityInputSchema }) body: CityInput,
  ): Promise<SavedRecord> {
    return this.records.create(userId, body.city);
  }

  @Get()
  @ApiOperation({ summary: 'Lista o histórico do usuário' })
  @ApiResponse({ status: 200, description: 'Do mais novo ao mais antigo' })
  list(@CurrentUserId() userId: string): Promise<SavedRecord[]> {
    return this.records.list(userId);
  }
}
