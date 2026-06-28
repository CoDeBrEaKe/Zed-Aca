import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReviewController } from 'src/controllers/review.controller';
import { Course, CourseSchema } from 'src/schemas/course.schema';
import { Enrollment, EnrollmentSchema } from 'src/schemas/enrollment.schema';
import { Review, ReviewSchema } from 'src/schemas/review.schema';
import { ReviewService } from 'src/services/review.service';
import { TokenModule } from 'src/token/token.module';
import { XPModule } from './xp.module';
import { User, UserSchema } from 'src/schemas/user.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Review.name, schema: ReviewSchema },
      { name: Course.name, schema: CourseSchema },
      { name: Enrollment.name, schema: EnrollmentSchema },
      { name: User.name, schema: UserSchema },
    ]),
    TokenModule,
    XPModule,
  ],
  controllers: [ReviewController],
  providers: [ReviewService],
})
export class ReviewModule {}
