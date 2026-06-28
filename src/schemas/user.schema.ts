import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { UserRole, VerificationStatus } from 'src/enums/user.enum';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 50,
  })
  fullname!: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: /^\S+@\S+\.\S+$/,
    index: true,
  })
  email!: string;

  @Prop({
    type: String,
    required: true,
    minLength: 8,
  })
  password!: string;

  @Prop({
    type: String,
    required: true,
    enum: Object.values(UserRole),
    default: UserRole.STUDENT,
  })
  role!: UserRole;

  @Prop({
    type: String,
    default:
      'https://res.cloudinary.com/dgagbheuj/image/upload/v1763194734/avatar-default-image_yc4xy4.jpg',
  })
  avatar!: string;

  @Prop({
    type: Boolean,
    default: false,
  })
  isVerified!: boolean;

  @Prop({
    type: Date,
    default: null,
  })
  lastSeen!: Date | null;

  @Prop({
    type: Boolean,
    default: false,
  })
  isBanned!: boolean;

  @Prop({
    type: String,
    enum: Object.values(VerificationStatus),
    default: VerificationStatus.PENDING,
  })
  verificationStatus!: VerificationStatus;

  @Prop()
  idCardImage!: string;

  @Prop()
  selfieImage!: string;

  @Prop({ default: null })
  resetPasswordCode!: string;

  @Prop({ default: null })
  resetPasswordExpiresAt!: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
