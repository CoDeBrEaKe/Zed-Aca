import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/schemas/user.schema';
import { Certificate, CertificateSchema } from 'src/schemas/certificate.schema';
import { Comment, CommentSchema } from 'src/schemas/comment.schema';
import { Enrollment, EnrollmentSchema } from 'src/schemas/enrollment.schema';
import { Follow, FollowSchema } from 'src/schemas/follow.schema';
import {
  Notification,
  NotificationSchema,
} from 'src/schemas/notification.schema';
import { Payment, PaymentSchema } from 'src/schemas/payment.schema';
import {
  SupportConversation,
  SupportConversationSchema,
} from 'src/schemas/support-conversation.schema';
import {
  SupportMessage,
  SupportMessageSchema,
} from 'src/schemas/support-message.schema';
import {
  TeacherReply,
  TeacherReplySchema,
} from 'src/schemas/teacher-reply.schema';
import {
  UserProfile,
  UserProfileSchema,
} from 'src/schemas/user-profile.schema';
import { UserStats, UserStatsSchema } from 'src/schemas/user-stats.schema';
import { XP, XPSchema } from 'src/schemas/xp.schema';
import { UserCleanUpService } from 'src/services/user-clean-up.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Certificate.name, schema: CertificateSchema },
      { name: Comment.name, schema: CommentSchema },
      { name: Enrollment.name, schema: EnrollmentSchema },
      { name: Follow.name, schema: FollowSchema },
      { name: Notification.name, schema: NotificationSchema },
      { name: Payment.name, schema: PaymentSchema },
      {
        name: SupportConversation.name,
        schema: SupportConversationSchema,
      },
      {
        name: SupportMessage.name,
        schema: SupportMessageSchema,
      },
      {
        name: TeacherReply.name,
        schema: TeacherReplySchema,
      },
      {
        name: UserProfile.name,
        schema: UserProfileSchema,
      },
      {
        name: UserStats.name,
        schema: UserStatsSchema,
      },
      {
        name: XP.name,
        schema: XPSchema,
      },
    ]),
  ],
  providers: [UserCleanUpService],
  exports: [UserCleanUpService],
})
export class UserCleanupModule {}
