import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class WeatherRecord {
  @Prop({ type: SchemaTypes.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, required: true })
  city: string;

  @Prop({ type: String, default: null })
  state: string | null;

  @Prop({ type: String, default: null })
  country: string | null;

  @Prop({ type: Number, required: true })
  latitude: number;

  @Prop({ type: Number, required: true })
  longitude: number;

  @Prop({ type: Number, required: true })
  temperatureC: number;

  @Prop({ type: Number, required: true })
  humidityPercent: number;

  @Prop({ type: Number, required: true })
  windSpeedKmh: number;

  @Prop({ type: Date, required: true })
  observedAt: Date;

  createdAt: Date;
}

export const WeatherRecordSchema = SchemaFactory.createForClass(WeatherRecord);

WeatherRecordSchema.index({ userId: 1, createdAt: -1 });
