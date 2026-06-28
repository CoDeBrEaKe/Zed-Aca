import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Comment, CommentDocument } from 'src/schemas/comment.schema';
import { Post, PostDocument } from 'src/schemas/post.schema';
import { Lesson, LessonDocument } from 'src/schemas/lesson.schema';
import { assertOwnerOrAdmin } from 'src/libs/helpers/assert-owner-admin';

import { response } from 'src/libs/helpers/response';
import { messages } from 'src/libs/helpers/messages';
import { AuthUser } from 'src/types/auth.user';
import { XPService } from './xp.service';
import { NotificationService } from './notification.service';
import { NotificationType } from 'src/enums/notification.enum';
import { Course, CourseDocument } from 'src/schemas/course.schema';
import { UserRole } from 'src/enums/user.enum';
import { User, UserDocument } from 'src/schemas/user.schema';

@Injectable()
export class CommentService {
  constructor(
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,

    @InjectModel(Post.name)
    private readonly postModel: Model<PostDocument>,

    @InjectModel(Course.name)
    private readonly courseModel: Model<CourseDocument>,

    @InjectModel(Lesson.name)
    private readonly lessonModel: Model<LessonDocument>,

    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,

    private readonly xpHistoryService: XPService,

    private readonly notificationService: NotificationService,
  ) {}

  async createComment(
    userId: Types.ObjectId,
    lessonId: Types.ObjectId,
    message: string,
  ) {
    await this.xpHistoryService.addXP(userId, 18, 'تم التفاعل ');

    const lesson = await this.lessonModel.findById(lessonId);

    if (!lesson) {
      throw new NotFoundException(messages.lesson.notFound);
    }

    const course = await this.courseModel.findById(lesson?.courseId);

    if (course?.isFree) {
      throw new ForbiddenException(
        messages.comment.create.notAllowedForFreeCourses,
      );
    }

    const comment = await this.commentModel.create({
      userId,
      lessonId,
      message,
    });

    await comment.populate('userId', 'fullname avatar');

    const user = await this.userModel.findById(userId);

    if (user?.role === UserRole.STUDENT) {
      const teachers = await this.userModel.find({
        role: UserRole.TEACHER,
      });

      await Promise.all(
        teachers.map((teacher) =>
          this.notificationService.createNotification({
            receiverId: teacher._id,
            senderId: userId,
            type: NotificationType.LESSON_COMMENT,
            targetId: lesson._id,
            isRead: false,
            link: `/courses/slug/${course?.slug}/learn`,
          }),
        ),
      );
    }

    return response(comment, messages.comment.create.success);
  }

  async getComments(lessonId: Types.ObjectId) {
    const comments = await this.commentModel
      .find({ lessonId })
      .sort({ createdAt: -1 })
      .populate('userId', 'fullname avatar email')
      .lean()
      .exec();

    return response(comments, null);
  }

  async deleteComment(commentId: Types.ObjectId, authUser: AuthUser) {
    const comment = await this.commentModel.findById(commentId);

    if (!comment) {
      throw new NotFoundException(messages.comment.notFound);
    }

    assertOwnerOrAdmin({
      ownerId: comment.userId.toString(),
      authUser,
      message: messages.comment.unauthorized,
    });

    await this.commentModel.deleteOne({ _id: commentId });

    return response(null, messages.comment.delete.success);
  }
}
