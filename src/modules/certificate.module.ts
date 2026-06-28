import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CertificateController } from 'src/controllers/certificate.controller';
import { Certificate, CertificateSchema } from 'src/schemas/certificate.schema';
import { Course, CourseSchema } from 'src/schemas/course.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { CertificateService } from 'src/services/certificate.service';
import { TokenModule } from 'src/token/token.module';
import { NotificationModule } from './notification.module';
import { UserStats, UserStatsSchema } from 'src/schemas/user-stats.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Certificate.name, schema: CertificateSchema },
      { name: Course.name, schema: CourseSchema },
      { name: User.name, schema: UserSchema },
      { name: UserStats.name, schema: UserStatsSchema },
    ]),
    TokenModule,
    NotificationModule,
  ],
  controllers: [CertificateController],
  providers: [CertificateService],
})
export class CertificateModule {}
