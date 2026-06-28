import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';

export type FollowDocument = Follow & Document;

@Schema({ timestamps: true })
export class Follow {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  follower!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  following!: Types.ObjectId;

  @Prop({ type: Boolean, default: false })
  isFollowing!: boolean;
}

export const FollowSchema = SchemaFactory.createForClass(Follow);
