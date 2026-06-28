import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { User } from './user.schema';
import { NotificationType } from 'src/enums/notification.enum';

export type NotificationDocument = Notification & Document;

@Schema({ timestamps: true })
export class Notification {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  senderId!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  receiverId!: Types.ObjectId;

  @Prop({
    required: true,
    enum: Object.values(NotificationType),
  })
  type!: NotificationType;

  @Prop({
    type: Types.ObjectId,
    required: true,
  })
  targetId!: Types.ObjectId;

  @Prop({
    default: false,
  })
  isRead!: boolean;

  @Prop({
    type: String,
    default: null,
  })
  link?: string;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);

NotificationSchema.index({ receiverId: 1 });
NotificationSchema.index({ senderId: 1 });
NotificationSchema.index({ receiverId: 1, isRead: 1 });
