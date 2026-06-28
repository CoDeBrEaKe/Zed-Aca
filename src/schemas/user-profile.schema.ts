import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Document } from 'mongoose';
import { User } from './user.schema';

export type UserProfileDocument = UserProfile & Document;

@Schema({ timestamps: true })
export class UserProfile {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  userId!: Types.ObjectId;

  @Prop({
    type: String,
    default: undefined,
    unique: true,
    trim: true,
    sparse: true,
  })
  username?: string;

  @Prop({ default: '', maxlength: 70 })
  bio!: string;

  @Prop()
  country!: string;

  @Prop({
    type: {
      website: { type: String, default: '' },
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      twitter: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    default: {},
  })
  social!: {
    website: string;
    github: string;
    linkedin: string;
    twitter: string;
    instagram: string;
    youtube: string;
  };
}

export const UserProfileSchema = SchemaFactory.createForClass(UserProfile);
