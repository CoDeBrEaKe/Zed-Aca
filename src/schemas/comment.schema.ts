import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from './user.schema';
import { CommentTargetType } from 'src/enums/comment.enum';
import { Lesson } from './lesson.schema';

export type CommentDocument = Comment & Document;

@Schema({ timestamps: true })
export class Comment {
  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
    index: true,
  })
  userId!: Types.ObjectId;


  @Prop({
    type: Types.ObjectId,
    ref: Lesson.name,
    required: true,
  })
  lessonId!: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    trim: true,
    maxlength: 5000,
  })
  message!: string;
}

export const CommentSchema = SchemaFactory.createForClass(Comment);

CommentSchema.index({ userId: 1, createdAt: -1 });
