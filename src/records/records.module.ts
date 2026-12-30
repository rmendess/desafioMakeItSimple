import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WeatherModule } from '../weather/weather.module.js';
import { WeatherRecord, WeatherRecordSchema } from './record.schema.js';
import { RecordsController } from './records.controller.js';
import { RecordsRepository } from './records.repository.js';
import { RecordsService } from './records.service.js';

@Module({
  imports: [
    WeatherModule,
    MongooseModule.forFeature([
      { name: WeatherRecord.name, schema: WeatherRecordSchema },
    ]),
  ],
  controllers: [RecordsController],
  providers: [RecordsService, RecordsRepository],
})
export class RecordsModule {}
