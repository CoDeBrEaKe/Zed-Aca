import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TeacherReplyController } from 'src/controllers/teacher-reply.controller';
import { Comment, CommentSchema } from 'src/schemas/comment.schema';
import {
  TeacherReply,
  TeacherReplySchema,
} from 'src/schemas/teacher-reply.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { TeacherReplyService } from 'src/services/teacher-reply.service';
import { TokenModule } from 'src/token/token.module';
import { XPModule } from './xp.module';
import { NotificationModule } from './notification.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TeacherReply.name, schema: TeacherReplySchema },
      { name: Comment.name, schema: CommentSchema },
      { name: User.name, schema: UserSchema },
    ]),
    TokenModule,
    XPModule,
    NotificationModule,
  ],
  controllers: [TeacherReplyController],
  providers: [TeacherReplyService],
})
export class TeacherReplyModule {}
