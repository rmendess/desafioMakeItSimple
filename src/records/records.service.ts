import { Injectable } from '@nestjs/common';
import { WeatherService } from '../weather/weather.service.js';
import { RecordsRepository, type SavedRecord } from './records.repository.js';

@Injectable()
export class RecordsService {
  constructor(
    private readonly weather: WeatherService,
    private readonly records: RecordsRepository,
  ) {}

  async create(userId: string, city: string): Promise<SavedRecord> {
    const weather = await this.weather.getByCity(city);
    return this.records.create(userId, weather);
  }

  list(userId: string): Promise<SavedRecord[]> {
    return this.records.findByUser(userId);
  }
}
