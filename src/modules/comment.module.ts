import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommentController } from 'src/controllers/comment.controller';
import { Comment, CommentSchema } from 'src/schemas/comment.schema';
import { Lesson, LessonSchema } from 'src/schemas/lesson.schema';
import { Post, PostSchema } from 'src/schemas/post.schema';
import { CommentService } from 'src/services/comment.service';
import { TokenModule } from 'src/token/token.module';
import { XPModule } from './xp.module';
import { NotificationModule } from './notification.module';
import { Course, CourseSchema } from 'src/schemas/course.schema';
import { User, UserSchema } from 'src/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Comment.name, schema: CommentSchema },
      { name: Post.name, schema: PostSchema },
      { name: Course.name, schema: CourseSchema },
      { name: Lesson.name, schema: LessonSchema },
      { name: User.name, schema: UserSchema },
    ]),
    TokenModule,
    XPModule,
    NotificationModule,
  ],
  controllers: [CommentController],
  providers: [CommentService],
})
export class CommentModule {}
