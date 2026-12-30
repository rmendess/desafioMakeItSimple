import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { type HydratedDocument, Model } from 'mongoose';
import type { Weather } from '../weather/weather.service.js';
import { WeatherRecord } from './record.schema.js';

export interface SavedRecord extends Weather {
  id: string;
  createdAt: Date;
}

@Injectable()
export class RecordsRepository {
  constructor(
    @InjectModel(WeatherRecord.name)
    private readonly records: Model<WeatherRecord>,
  ) {}

  async create(userId: string, weather: Weather): Promise<SavedRecord> {
    const record = await this.records.create({ ...weather, userId });
    return this.toSavedRecord(record);
  }

  async findByUser(userId: string): Promise<SavedRecord[]> {
    const records = await this.records.find({ userId }).sort({ createdAt: -1 });
    return records.map((record) => this.toSavedRecord(record));
  }

  async deleteByUser(userId: string, id: string): Promise<boolean> {
    const result = await this.records.deleteOne({ _id: id, userId });
    return result.deletedCount === 1;
  }

  private toSavedRecord(record: HydratedDocument<WeatherRecord>): SavedRecord {
    return {
      id: record.id,
      city: record.city,
      state: record.state,
      country: record.country,
      latitude: record.latitude,
      longitude: record.longitude,
      temperatureC: record.temperatureC,
      humidityPercent: record.humidityPercent,
      windSpeedKmh: record.windSpeedKmh,
      observedAt: record.observedAt,
      createdAt: record.createdAt,
    };
  }
}
