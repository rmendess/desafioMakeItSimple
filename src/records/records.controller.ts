import { Body, Controller, Get, Post } from '@nestjs/common';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';
import { type CityInput, cityInputSchema } from '../weather/weather.schemas.js';
import type { SavedRecord } from './records.repository.js';
import { RecordsService } from './records.service.js';

@Controller('records')
export class RecordsController {
  constructor(private readonly records: RecordsService) {}

  @Post()
  create(
    @CurrentUserId() userId: string,
    @Body({ schema: cityInputSchema }) body: CityInput,
  ): Promise<SavedRecord> {
    return this.records.create(userId, body.city);
  }

  @Get()
  list(@CurrentUserId() userId: string): Promise<SavedRecord[]> {
    return this.records.list(userId);
  }
}
