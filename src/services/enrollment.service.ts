import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Enrollment, EnrollmentDocument } from 'src/schemas/enrollment.schema';
import { Course, CourseDocument } from 'src/schemas/course.schema';
import { Lesson, LessonDocument } from 'src/schemas/lesson.schema';
import { messages } from 'src/libs/helpers/messages';
import { response } from 'src/libs/helpers/response';
import { XPService } from './xp.service';
import { UserRole } from 'src/enums/user.enum';
import { User, UserDocument } from 'src/schemas/user.schema';
import { UserStats, UserStatsDocument } from 'src/schemas/user-stats.schema';

@Injectable()
export class EnrollmentService {
  constructor(
    @InjectModel(Enrollment.name)
    private readonly enrollmentModel: Model<EnrollmentDocument>,

    @InjectModel(Course.name)
    private readonly courseModel: Model<CourseDocument>,

    @InjectModel(Lesson.name)
    private readonly lessonModel: Model<LessonDocument>,

    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,

    @InjectModel(UserStats.name)
    private readonly userStatsModel: Model<UserStatsDocument>,

    private readonly xpHistoryService: XPService,
  ) {}

  async enroll(userId: Types.ObjectId, courseId: Types.ObjectId) {
    const course = await this.courseModel.findById(courseId);

    if (!course) {
      throw new NotFoundException(messages.course.notFound);
    }

    const alreadyEnrolled = await this.enrollmentModel.findOne({
      userId,
      courseId,
    });

    if (alreadyEnrolled) {
      throw new BadRequestException(messages.enrollment.enroll.already);
    }

    if (!course.isFree) {
      throw new ForbiddenException(messages.enrollment.enroll.purchase);
    }

    const enrollment = await this.enrollmentModel.create({
      userId,
      courseId,
      progress: 0,
      completedLessons: [],
      completed: false,
      enrolledAt: new Date(),
    });

    return response(enrollment, messages.enrollment.enroll.success);
  }

  async getMyCourses(userId: Types.ObjectId) {
    const enrollments = await this.enrollmentModel
      .find({ userId })
      .populate('courseId')
      .lean()
      .exec();

    return response(enrollments, null);
  }

  async completeLesson(
    userId: Types.ObjectId,
    courseId: Types.ObjectId,
    lessonId: Types.ObjectId,
  ) {
    const enrollment = await this.enrollmentModel.findOne({
      userId,
      courseId,
    });

    if (!enrollment) {
      throw new ForbiddenException(
        messages.enrollment.completeLesson.notEnrolled,
      );
    }

    const lesson = await this.lessonModel.findById(lessonId);

    if (!lesson) {
      throw new NotFoundException(messages.lesson.notFound);
    }

    if (!enrollment.completedLessons.includes(lessonId)) {
      enrollment.completedLessons.push(lessonId);
      await this.userStatsModel.updateOne(
        { userId },
        {
          $inc: {
            completedLessons: 1,
          },
        },
      );
    } else {
      throw new BadRequestException(
        messages.enrollment.completeLesson.alreadyCompleted,
      );
    }

    // update progress
    const totalLessons = await this.lessonModel.countDocuments({
      courseId,
    });

    const completedCount = enrollment.completedLessons.length;

    enrollment.progress = Math.round((completedCount / totalLessons) * 100);

    // mark course completed
    if (enrollment.progress === 100) {
      enrollment.completed = true;

      await this.userStatsModel.updateOne(
        { userId },
        {
          $inc: {
            completedCourses: 1,
          },
        },
      );
    }

    await this.xpHistoryService.addXP(userId, 10, 'تم اكمال الدرس');

    await enrollment.save();

    return response(enrollment, messages.enrollment.completeLesson.success);
  }

  async isEnrolled(userId: Types.ObjectId, courseId: Types.ObjectId) {
    const user = await this.userModel.findById(userId);

    if (user?.role === UserRole.TEACHER || user?.role === UserRole.ADMIN) {
      return response(
        {
          isEnrolled: true,
        },
        null,
      );
    }

    const enrollment = await this.enrollmentModel.findOne({
      userId,
      courseId,
    });

    return response(
      {
        isEnrolled: !!enrollment,
      },
      null,
    );
  }
}
