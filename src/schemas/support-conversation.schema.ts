import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

import { User } from './user.schema';
import { SupportConversationStatus } from 'src/enums/support-conversation.enum';

export type SupportConversationDocument = SupportConversation & Document;

@Schema({ timestamps: true })
export class SupportConversation {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  studentId!: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(SupportConversationStatus),
    default: SupportConversationStatus.OPEN,
  })
  status!: SupportConversationStatus;

  @Prop({
    default: '',
    trim: true,
  })
  lastMessage!: string;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    default: null,
  })
  lastMessageSenderId!: Types.ObjectId | null;

  @Prop({
    type: Date,
    default: null,
  })
  closedAt!: Date | null;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    default: null,
  })
  closedBy!: Types.ObjectId | null;
}

export const SupportConversationSchema =
  SchemaFactory.createForClass(SupportConversation);

// فهرس عام لتسريع جلب محادثات الدعم/الإدمن مرتبة بآخر تحديث
SupportConversationSchema.index({ updatedAt: -1 });

// فهرس لجلب محادثات الطالب
SupportConversationSchema.index({ studentId: 1, updatedAt: -1 });

// فهرس لفلترة حسب الحالة (للوحة الدعم: عرض المفتوحة أولاً)
SupportConversationSchema.index({ status: 1, updatedAt: -1 });

/**
 * Partial unique index: يمنع وجود أكثر من محادثة بحالة OPEN لنفس الطالب.
 * بما أن الحالة محصورة بين OPEN/CLOSED (راجع enum)، هذا الفهرس يضمن
 * على مستوى قاعدة البيانات عدم تكرار محادثة مفتوحة لنفس studentId،
 * حتى لو حصل race condition بين طلبين متزامنين من نفس الطالب.
 */
SupportConversationSchema.index(
  { studentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: SupportConversationStatus.OPEN,
    },
    name: 'unique_open_conversation_per_student',
  },
);
