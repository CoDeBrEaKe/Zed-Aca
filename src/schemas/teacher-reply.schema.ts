import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Comment } from './comment.schema';
import { User } from './user.schema';

export type TeacherReplyDocument = TeacherReply & Document;

@Schema({ timestamps: true })
export class TeacherReply {
  @Prop({
    type: Types.ObjectId,
    ref: Comment.name,
    required: true,
    index: true,
  })
  commentId!: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
    index: true,
  })
  teacherId!: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    trim: true,
    maxlength: 5000,
  })
  message!: string;
}

export const TeacherReplySchema = SchemaFactory.createForClass(TeacherReply);
