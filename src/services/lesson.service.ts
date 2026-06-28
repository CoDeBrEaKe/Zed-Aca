import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { join } from 'path';
import * as fs from 'fs/promises';
import { CreateOrUpdateLessonDTO } from 'src/dtos/lesson/create-update-lesson';
import { UserRole } from 'src/enums/user.enum';
import { messages } from 'src/libs/helpers/messages';
import { response } from 'src/libs/helpers/response';
import { Course, CourseDocument } from 'src/schemas/course.schema';
import { Enrollment, EnrollmentDocument } from 'src/schemas/enrollment.schema';
import { Lesson, LessonDocument } from 'src/schemas/lesson.schema';
import { AuthUser } from 'src/types/auth.user';

@Injectable()
export class LessonService {
  constructor(
    @InjectModel(Lesson.name)
    private readonly lessonModel: Model<LessonDocument>,

    @InjectModel(Course.name)
    private readonly courseModel: Model<CourseDocument>,
    @InjectModel(Enrollment.name)
    private readonly enrollmentModel: Model<EnrollmentDocument>,
  ) {}

  async createLesson(
    courseId: Types.ObjectId,
    data: CreateOrUpdateLessonDTO,
    file: Express.Multer.File,
  ) {
    const { title, description, duration, order, resources, isPreview } = data;

    if (!title || !description || duration == null || order == null) {
      throw new BadRequestException(messages.lesson.create.requiredFiels);
    }

    if (!file) {
      throw new BadRequestException(messages.lesson.create.fileRequired);
    }

    const videoUrl = `/uploads/videos/${file.filename}`;

    const lesson = await this.lessonModel.create({
      courseId,
      title,
      description,
      duration,
      order,
      resources: resources ?? [],
      isPreview: isPreview ?? false,
      videoUrl,
    });
    return response(lesson, messages.lesson.create.success);
  }

  async updateLesson(
    lessonId: Types.ObjectId,
    data: Partial<Lesson>,
    file?: Express.Multer.File,
  ) {
    const lesson = await this.lessonModel.findById(lessonId);

    if (!lesson) {
      throw new NotFoundException(messages.lesson.notFound);
    }

    let videoUrl = lesson.videoUrl;

    if (file) {
      const videoPath = join(
        process.cwd(),
        lesson.videoUrl.replace('/uploads/', 'uploads/'),
      );

      try {
        await fs.unlink(videoPath);
      } catch {}

      videoUrl = `/uploads/videos/${file.filename}`;
    }

    const updatedLesson = await this.lessonModel.findByIdAndUpdate(
      lessonId,
      {
        ...data,
        videoUrl,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    return response(updatedLesson, messages.lesson.update.success);
  }

  async deleteLesson(lessonId: Types.ObjectId) {
    const lesson = await this.lessonModel.findById(lessonId);

    if (!lesson) {
      throw new NotFoundException(messages.lesson.notFound);
    }

    await this.lessonModel.deleteOne({
      _id: lesson._id,
    });

    return response(null, messages.lesson.delete.success);
  }

  async getLessonsByCourse(courseId: Types.ObjectId) {
    const course = await this.courseModel.findById(courseId);

    if (!course) {
      throw new NotFoundException(messages.course.notFound);
    }

    const lessons = await this.lessonModel
      .find({ courseId })
      .sort({ order: 1 })
      .lean()
      .exec();

    return response(lessons, null);
  }

  async getLessonById(lessonId: Types.ObjectId, authUser: AuthUser) {
    const lesson = await this.lessonModel.findById(lessonId);

    if (!lesson) {
      throw new NotFoundException(messages.lesson.notFound);
    }

    if (authUser.role === UserRole.ADMIN) {
      return response(lesson, null);
    }

    const enrollment = await this.enrollmentModel.findOne({
      userId: authUser._id,
      courseId: lesson.courseId,
    });

    const isEnrolled = !!enrollment;

    if (!lesson.isPreview && !isEnrolled) {
      throw new ForbiddenException(messages.course.notPurchased);
    }

    return response(lesson, null);
  }
}
