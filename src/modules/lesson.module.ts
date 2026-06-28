import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LessonController } from 'src/controllers/lesson.controller';
import { Course, CourseSchema } from 'src/schemas/course.schema';
import { Enrollment, EnrollmentSchema } from 'src/schemas/enrollment.schema';
import { Lesson, LessonSchema } from 'src/schemas/lesson.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { LessonService } from 'src/services/lesson.service';
import { TokenModule } from 'src/token/token.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Lesson.name, schema: LessonSchema },
      { name: Course.name, schema: CourseSchema },
      { name: Enrollment.name, schema: EnrollmentSchema },
      { name: User.name, schema: UserSchema },
    ]),
    TokenModule,
  ],
  controllers: [LessonController],
  providers: [LessonService],
})
export class LessonModule {}
