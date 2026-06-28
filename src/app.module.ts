import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AnnouncementModule } from './modules/announcement.module';
import { AuthModule } from './modules/auth.module';
import { CertificateModule } from './modules/certificate.module';
import { CommentModule } from './modules/comment.module';
import { CourseModule } from './modules/course.module';
import { EnrollmentModule } from './modules/enrollment.module';
import { FollowModule } from './modules/follow.module';
import { LessonModule } from './modules/lesson.module';
import { NotificationModule } from './modules/notification.module';
import { PostModule } from './modules/post.module';
import { ReviewModule } from './modules/review.module';
import { SupportConversationModule } from './modules/support-conversation.module';
import { SupportMessageModule } from './modules/support-message.module';
import { TeacherReplyModule } from './modules/teacher-reply.module';
import { UserModule } from './modules/user.module';
import { XPModule } from './modules/xp.module';
import { SupportMessageGateway } from './gateways/support-message.gateway';
import { NotificationGateway } from './gateways/notification.gateway';
import { UserProfileModule } from './modules/user-profile.module';
import { PaymentModule } from './modules/payment.module';
import { UserCleanupModule } from './modules/user-clean-up.module';
import { MailModule } from './modules/mail.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGO_URL as string),
    AnnouncementModule,
    AuthModule,
    CertificateModule,
    CommentModule,
    CourseModule,
    EnrollmentModule,
    FollowModule,
    LessonModule,
    NotificationModule,
    PostModule,
    ReviewModule,
    SupportConversationModule,
    SupportMessageModule,
    TeacherReplyModule,
    UserProfileModule,
    UserModule,
    PaymentModule,
    XPModule,
    UserCleanupModule,
    MailModule,
  ],
  controllers: [AppController],
  providers: [AppService, SupportMessageGateway, NotificationGateway],
})
export class AppModule {}
