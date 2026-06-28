import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EnrollmentController } from 'src/controllers/enrollment.controller';
import { Course, CourseSchema } from 'src/schemas/course.schema';
import { Enrollment, EnrollmentSchema } from 'src/schemas/enrollment.schema';
import { Lesson, LessonSchema } from 'src/schemas/lesson.schema';
import { EnrollmentService } from 'src/services/enrollment.service';
import { TokenModule } from 'src/token/token.module';
import { XPModule } from './xp.module';
import { User, UserSchema } from 'src/schemas/user.schema';
import { UserStats, UserStatsSchema } from 'src/schemas/user-stats.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Enrollment.name, schema: EnrollmentSchema },
      { name: Lesson.name, schema: LessonSchema },
      { name: Course.name, schema: CourseSchema },
      { name: User.name, schema: UserSchema },
      { name: UserStats.name, schema: UserStatsSchema },
    ]),
    TokenModule,
    XPModule,
  ],
  controllers: [EnrollmentController],
  providers: [EnrollmentService],
})
export class EnrollmentModule {}
