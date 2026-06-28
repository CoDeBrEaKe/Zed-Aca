import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';

export type UserStatsDocument = UserStats & Document;

@Schema({ timestamps: true })
export class UserStats {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  userId!: Types.ObjectId;

  @Prop({ default: 0, min: 0 })
  xp!: number;

  @Prop({ default: 1, min: 1 })
  level!: number;

  @Prop({ default: 0, min: 0 })
  completedCourses!: number;

  @Prop({ default: 0, min: 0 })
  completedLessons!: number;

  @Prop({ default: 0, min: 0 })
  certificatesCount!: number;
}

export const UserStatsSchema = SchemaFactory.createForClass(UserStats);
