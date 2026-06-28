import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Course } from './course.schema';

export type LessonDocument = Lesson & Document;

@Schema({ timestamps: true })
export class Lesson {
  @Prop({
    type: Types.ObjectId,
    ref: Course.name,
    required: true,
  })
  courseId!: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
  })
  title!: string;

  @Prop({
    type: String,
    required: true,
  })
  description!: string;

  @Prop({
    type: String,
    required: true,
  })
  videoUrl!: string;

  @Prop({
    type: Number,
    required: true,
  })
  duration!: number;

  @Prop({
    type: Number,
    required: true,
  })
  order!: number;

  @Prop({
    type: [String],
    default: [],
  })
  resources!: string[];

  @Prop({
    type: Boolean,
    default: false,
  })
  isPreview!: boolean;
}

export const LessonSchema = SchemaFactory.createForClass(Lesson);
