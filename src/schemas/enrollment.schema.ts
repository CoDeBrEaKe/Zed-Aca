import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Course } from './course.schema';
import { User } from './user.schema';

export type EnrollmentDocument = Enrollment & Document;

@Schema({ timestamps: true })
export class Enrollment {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  userId!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: Course.name,
    required: true,
  })
  courseId!: Types.ObjectId;

  @Prop({
    type: Number,
    default: 0,
  })
  progress!: number;

  @Prop({
    type: [Types.ObjectId],
    default: [],
  })
  completedLessons!: Types.ObjectId[];

  @Prop({
    type: Boolean,
    default: false,
  })
  completed!: boolean;

  @Prop({
    type: Date,
    default: Date.now,
  })
  enrolledAt!: Date;
}

export const EnrollmentSchema = SchemaFactory.createForClass(Enrollment);
