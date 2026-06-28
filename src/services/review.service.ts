import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from 'src/schemas/review.schema';
import { Course, CourseDocument } from 'src/schemas/course.schema';
import { Enrollment, EnrollmentDocument } from 'src/schemas/enrollment.schema';
import { response } from 'src/libs/helpers/response';
import { messages } from 'src/libs/helpers/messages';
import { assertOwnerOrAdmin } from 'src/libs/helpers/assert-owner-admin';
import { AuthUser } from 'src/types/auth.user';
import { XPService } from './xp.service';
import { CreateReviewDTO } from 'src/dtos/review/create-review.dto';

@Injectable()
export class ReviewService {
  constructor(
    @InjectModel(Review.name)
    private readonly reviewModel: Model<ReviewDocument>,

    @InjectModel(Course.name)
    private readonly courseModel: Model<CourseDocument>,

    @InjectModel(Enrollment.name)
    private readonly enrollmentModel: Model<EnrollmentDocument>,

    private readonly xpHistoryService: XPService,
  ) {}

  async createReview(
    userId: Types.ObjectId,
    courseId: Types.ObjectId,
    data: CreateReviewDTO,
  ) {
    const course = await this.courseModel.findById(courseId);

    if (!course) {
      throw new NotFoundException(messages.course.notFound);
    }

    const enrollment = await this.enrollmentModel.findOne({
      userId,
      courseId,
    });

    if (!enrollment) {
      throw new ForbiddenException(messages.enrollment.enroll.purchase);
    }

    const existing = await this.reviewModel.findOne({
      userId,
      courseId,
    });

    let review: Review;

    if (existing) {
      existing.rating = data.rating;
      existing.comment = data.comment;
      review = await existing.save();
    } else {
      review = await this.reviewModel.create({
        userId,
        courseId,
        rating: data.rating,
        comment: data.comment,
      });
    }

    await this.xpHistoryService.addXP(userId, 17, 'تم تقييم الكورس');

    return response(review, messages.review.success);
  }

  async getCourseReviews(courseId: Types.ObjectId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const reviews = await this.reviewModel
      .find({ courseId })
      .populate('userId', 'fullname avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();

    return response(reviews, null);
  }

  async deleteReview(authUser: AuthUser, reviewId: Types.ObjectId) {
    const review = await this.reviewModel.findById(reviewId);

    if (!review) {
      throw new NotFoundException(messages.review.notFound);
    }

    assertOwnerOrAdmin({
      ownerId: review.userId.toString(),
      authUser,
      message: messages.review.unauthorized,
    });
    await this.reviewModel.deleteOne({ _id: reviewId });

    return response(null, messages.review.delete.success);
  }
}
