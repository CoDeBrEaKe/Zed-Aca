import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';
import { Course } from './course.schema';
import { PaymentProvider, PaymentStatus } from 'src/enums/payment.enum';

export type PaymentDocument = Payment & Document;

@Schema({ timestamps: true })
export class Payment {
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
    required: true,
    min: 0,
  })
  amount!: number;

  @Prop({
    required: true,
    default: 'USD',
  })
  currency!: string;

  @Prop({
    type: String,
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
    index: true,
  })
  status!: PaymentStatus;

  @Prop({
    type: String,
    enum: PaymentProvider,
    required: true,
  })
  provider!: PaymentProvider;

  @Prop({
    type: String,
    default: null,
  })
  transactionId?: string;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
