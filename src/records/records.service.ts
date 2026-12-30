import { Injectable, NotFoundException } from '@nestjs/common';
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

  async delete(userId: string, id: string): Promise<void> {
    const deleted = await this.records.deleteByUser(userId, id);
    if (!deleted) throw new NotFoundException('Registro não encontrado');
  }
}
