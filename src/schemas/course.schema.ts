import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { CourseLevel } from 'src/enums/course.enum';
import { User } from './user.schema';

export type CourseDocument = Course & Document;

@Schema({ timestamps: true })
export class Course {
  @Prop({
    type: String,
    required: true,
    trim: true,
    maxlength: 150,
  })
  title!: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true,
  })
  slug!: string;

  @Prop({
    type: String,
    required: true,
    maxlength: 5000,
  })
  description!: string;

  @Prop({
    type: String,
    required: true,
  })
  thumbnail!: string;

  @Prop({
    type: String,
    required: true,
    enum: Object.values(CourseLevel),
    default: CourseLevel.BEGINNER,
  })
  level!: CourseLevel;


  @Prop({
    type: Number,
    default: 0,
    min: 0,
  })
  price!: number;

  @Prop({
    type: Boolean,
    default: true,
  })
  isFree!: boolean;

  @Prop({
    type: String,
    required: true,
    index: true,
  })
  category!: string;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  instructorId!: Types.ObjectId;

  @Prop({
    type: Number,
    default: 0,
    min: 0,
  })
  totalLessons!: number;

  @Prop({
    type: Number,
    default: 0,
    min: 0,
  })
  totalStudents!: number;
}

export const CourseSchema = SchemaFactory.createForClass(Course);
