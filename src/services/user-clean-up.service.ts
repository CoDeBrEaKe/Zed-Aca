import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  Certificate,
  CertificateDocument,
} from 'src/schemas/certificate.schema';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from 'src/schemas/comment.schema';
import { Enrollment, EnrollmentDocument } from 'src/schemas/enrollment.schema';
import { Follow, FollowDocument } from 'src/schemas/follow.schema';
import {
  Notification,
  NotificationDocument,
} from 'src/schemas/notification.schema';
import { Payment, PaymentDocument } from 'src/schemas/payment.schema';
import {
  SupportConversation,
  SupportConversationDocument,
} from 'src/schemas/support-conversation.schema';
import {
  SupportMessage,
  SupportMessageDocument,
} from 'src/schemas/support-message.schema';
import {
  TeacherReply,
  TeacherReplyDocument,
} from 'src/schemas/teacher-reply.schema';
import {
  UserProfile,
  UserProfileDocument,
} from 'src/schemas/user-profile.schema';
import { UserStats, UserStatsDocument } from 'src/schemas/user-stats.schema';
import { XP, XPDocument } from 'src/schemas/xp.schema';

@Injectable()
export class UserCleanUpService {
  constructor(
    @InjectModel(Certificate.name)
    private readonly certificateModel: Model<CertificateDocument>,
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,
    @InjectModel(Enrollment.name)
    private readonly enrollmentModel: Model<EnrollmentDocument>,
    @InjectModel(Follow.name)
    private readonly followModel: Model<FollowDocument>,
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>,
    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,
    @InjectModel(SupportConversation.name)
    private readonly supportConversationModel: Model<SupportConversationDocument>,
    @InjectModel(SupportMessage.name)
    private readonly supportMessageModel: Model<SupportMessageDocument>,
    @InjectModel(TeacherReply.name)
    private readonly teacherReplyModel: Model<TeacherReplyDocument>,
    @InjectModel(UserProfile.name)
    private readonly userProfileModel: Model<UserProfileDocument>,
    @InjectModel(UserStats.name)
    private readonly userStatsModel: Model<UserStatsDocument>,
    @InjectModel(XP.name)
    private readonly xpModel: Model<XPDocument>,
  ) {}

  async cleanup(userId: Types.ObjectId) {
    await Promise.all([
      this.certificateModel.deleteMany({ userId }),
      this.commentModel.deleteMany({ userId }),
      this.enrollmentModel.deleteMany({ userId }),
      this.followModel.deleteMany({
        $or: [{ follower: userId }, { following: userId }],
      }),
      this.notificationModel.deleteMany({
        $or: [{ senderId: userId }, { receiverId: userId }],
      }),
      this.paymentModel.deleteMany({ userId }),
      this.teacherReplyModel.deleteMany({ teacherId: userId }),
      this.userProfileModel.deleteMany({ userId }),
      this.userStatsModel.deleteMany({ userId }),
      this.xpModel.deleteMany({ userId }),
    ]);
    const conversations = await this.supportConversationModel.find(
      { userId },
      { _id: 1 },
    );

    const conversationIds = conversations.map((c) => c._id);

    await this.supportMessageModel.deleteMany({
      conversationId: { $in: conversationIds },
    });

    await this.supportConversationModel.deleteMany({
      userId,
    });
  }
}
