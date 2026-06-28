import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';
import { Course } from './course.schema';

export type CertificateDocument = Certificate & Document;

@Schema({ timestamps: true })
export class Certificate {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
    index: true,
  })
  userId!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: Course.name,
    required: true,
    index: true,
  })
  courseId!: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
  })
  certificateImage!: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  verificationId!: string;

  @Prop({
    type: String,
    required: true,
  })
  qrCode!: string;

  @Prop({
    type: Number,
    default: 0,
  })
  grade!: number;

  @Prop({
    type: Date,
    default: Date.now(),
  })
  issuedAt!: Date;

  @Prop({
    type: String,
    default: 'شهادة معتمدة',
  })
  type!: string;
}

export const CertificateSchema = SchemaFactory.createForClass(Certificate);
