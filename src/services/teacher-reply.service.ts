import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  TeacherReply,
  TeacherReplyDocument,
} from 'src/schemas/teacher-reply.schema';
import { Comment, CommentDocument } from 'src/schemas/comment.schema';
import { User, UserDocument } from 'src/schemas/user.schema';
import { response } from 'src/libs/helpers/response';
import { messages } from 'src/libs/helpers/messages';
import { UserRole } from 'src/enums/user.enum';
import { assertOwnerOrAdmin } from 'src/libs/helpers/assert-owner-admin';
import { AuthUser } from 'src/types/auth.user';
import { XPService } from './xp.service';
import { NotificationService } from './notification.service';
import { NotificationType } from 'src/enums/notification.enum';

@Injectable()
export class TeacherReplyService {
  constructor(
    @InjectModel(TeacherReply.name)
    private readonly teacherReplyModel: Model<TeacherReplyDocument>,

    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    private readonly xpHistoryService: XPService,
    private readonly notificationService: NotificationService,
  ) {}

  async createReply(
    teacherId: Types.ObjectId,
    commentId: Types.ObjectId,
    message: string,
  ) {
    const comment = await this.commentModel.findById(commentId);

    if (!comment) {
      throw new NotFoundException(messages.comment.notFound);
    }

    if (!message) {
      throw new BadRequestException(messages.comment.create.messageRequired);
    }

    const teacher = await this.userModel.findById(teacherId);

    if (!teacher) {
      throw new NotFoundException(messages.teacherReply.teacher.notFound);
    }

    if (teacher.role !== UserRole.TEACHER && teacher.role !== UserRole.ADMIN) {
      throw new ForbiddenException(messages.teacherReply.create.notAllowed);
    }

    const reply = await this.teacherReplyModel.create({
      commentId,
      teacherId,
      message,
    });

    await reply.populate('teacherId', 'fullname avatar');

    await this.xpHistoryService.addXP(teacherId, 23, 'تم الرد على الطلاب');

    await this.notificationService.createNotification({
      receiverId: comment.userId,
      senderId: teacherId,
      type: NotificationType.COMMENT_REPLY,
      targetId: comment._id,
      isRead: false,
    });

    return response(reply, messages.teacherReply.create.success);
  }

  async getReplyByComment(commentId: Types.ObjectId) {
    const reply = await this.teacherReplyModel
      .findOne({ commentId })
      .populate('teacherId', 'fullname avatar')
      .lean()
      .exec();

    if (!reply) {
      throw new NotFoundException(messages.teacherReply.get.notFound);
    }

    return response(reply, null);
  }

  async updateReply(
    authUser: AuthUser,
    replyId: Types.ObjectId,
    message: string,
  ) {
    if (!message) {
      throw new BadRequestException(messages.comment.create.messageRequired);
    }

    const reply = await this.teacherReplyModel.findById(replyId);

    if (!reply) {
      throw new NotFoundException(messages.teacherReply.update.notFound);
    }

    assertOwnerOrAdmin({
      ownerId: reply.teacherId.toString(),
      authUser,
      message: messages.teacherReply.update.notAllowed,
    });

    reply.message = message;
    await reply.save();

    return response(reply, messages.teacherReply.update.success);
  }

  async deleteReply(authUser: AuthUser, replyId: Types.ObjectId) {
    const reply = await this.teacherReplyModel.findById(replyId);

    if (!reply) {
      throw new NotFoundException(messages.teacherReply.delete.notFound);
    }

    assertOwnerOrAdmin({
      ownerId: reply.teacherId.toString(),
      authUser,
      message: messages.teacherReply.delete.notAllowed,
    });

    await this.teacherReplyModel.deleteOne({ _id: replyId });

    return response(null, messages.teacherReply.delete.success);
  }
}
