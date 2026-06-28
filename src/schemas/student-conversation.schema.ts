/*

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';

export type StudentConversationDocument = StudentConversation & Document;

@Schema({ timestamps: true })
export class StudentConversation {
  @Prop({
    type: [
      {
        type: Types.ObjectId,
        ref: User.name,
      },
    ],
    required: true,
    index: true,
  })
  participants!: Types.ObjectId[];

  @Prop({
    default: '',
  })
  lastMessage!: string;

  @Prop({
    default: Date.now,
  })
  updatedAt!: Date;
}

export const StudentConversationSchema =
  SchemaFactory.createForClass(StudentConversation);

STUDENT MESSAGE SYSTEM


  Conversation
- _id
- participants[]
- lastMessage
- createdAt

Message
- _id
- conversationId
- senderId
- message
- seen
- createdAt
 */
