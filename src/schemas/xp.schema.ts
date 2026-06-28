import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';

export type XPDocument = XP & Document;

@Schema({ timestamps: true })
export class XP {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
    index: true,
  })
  userId!: Types.ObjectId;

  @Prop({
    type: Number,
    required: true,
  })
  amount!: number;

  @Prop({
    type: String,
    required: true,
    trim: true,
    maxlength: 255,
  })
  reason!: string;
}

export const XPSchema = SchemaFactory.createForClass(XP);
