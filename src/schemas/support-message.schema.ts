import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';
import { SupportConversation } from './support-conversation.schema';

export type SupportMessageDocument = SupportMessage & Document;

@Schema({ timestamps: true })
export class SupportMessage {
  @Prop({
    type: Types.ObjectId,
    ref: SupportConversation.name,
    required: true,
    index: true,
  })
  conversationId!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  senderId!: Types.ObjectId;

  @Prop({
    required: false,
    trim: true,
  })
  message!: string;

  @Prop({
    type: [String],
    default: [],
  })
  attachments!: string[];

  @Prop({
    default: false,
  })
  isRead!: boolean;
}

export const SupportMessageSchema =
  SchemaFactory.createForClass(SupportMessage);

// لتسريع جلب رسائل محادثة معينة مرتبة زمنيًا (الاستخدام الأكثر تكرارًا)
SupportMessageSchema.index({ conversationId: 1, createdAt: 1 });

// لتسريع عملية markAsRead (فلترة بحسب conversationId + senderId + isRead)
SupportMessageSchema.index({ conversationId: 1, senderId: 1, isRead: 1 });
