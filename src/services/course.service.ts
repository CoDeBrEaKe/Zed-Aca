import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Course, CourseDocument } from 'src/schemas/course.schema';
import { response } from 'src/libs/helpers/response';
import { messages } from 'src/libs/helpers/messages';
import { uploadToCloudinary } from 'src/libs/cloudinary';
import { CreateCourseDto } from 'src/dtos/course/create-course.dto';
import { UpdateCourseDto } from 'src/dtos/course/update-course.dto';

@Injectable()
export class CourseService {
  constructor(
    @InjectModel(Course.name)
    private readonly courseModel: Model<CourseDocument>,
  ) {}

  async createCourse(instructorId: Types.ObjectId, thumbnail: Express.Multer.File, data: CreateCourseDto) {
    const { title, slug, description, level, category, price, isFree } = data;


    if (!thumbnail) {
      throw new BadRequestException(messages.course.create.thumbnailRequired);
    }

    const slugExists = await this.courseModel
      .findOne({ slug: slug })
      .lean()
      .exec();

    if (slugExists) {
      throw new BadRequestException(messages.course.create.alreadySlug);
    }

    const upload = await uploadToCloudinary(
      thumbnail,
      'courses/thumbnails',
      'image',
    );

    const course = await this.courseModel.create({
      title,
      slug,
      description,
      level,
      price: isFree ? 0 : price,
      isFree,
      category,
      instructorId,
      thumbnail: upload.secure_url,
    });

    return response(course, messages.course.create.success);
  }
  async getCourses() {
    const courses = await this.courseModel
      .find()
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return response(courses, null);
  }

  async getCourseById(courseId: Types.ObjectId) {
    const course = await this.courseModel.findById(courseId).lean().exec();

    if (!course) {
      throw new NotFoundException(messages.course.notFound);
    }

    return response(course, null);
  }

  async getCourseBySlug(slug: string) {
    const course = await this.courseModel.findOne({ slug }).lean().exec();

    if (!course) {
      throw new NotFoundException(messages.course.notFound);
    }

    return response(course, null);
  }

  async updateCourse(
    courseId: Types.ObjectId,
    data: UpdateCourseDto,
    thumbnail?: Express.Multer.File,
  ) {
    const course = await this.courseModel.findById(courseId);

    if (!course) {
      throw new NotFoundException(messages.course.notFound);
    }

    const updateData: UpdateCourseDto  = { ...data };

    if (data.slug && data.slug !== course.slug) {
      const slugExists = await this.courseModel.exists({ slug: data.slug });

      if (slugExists) {
        throw new BadRequestException(messages.course.create.alreadySlug);
      }
    }

    if (typeof data.isFree !== 'undefined') {
      updateData.price = data.isFree ? 0 : data.price;
    }

    if (thumbnail) {
      const upload = await uploadToCloudinary(
        thumbnail,
        'courses/thumbnails',
        'image',
      );

      updateData.thumbnail = upload.secure_url;
    }

    const updatedCourse = await this.courseModel
      .findByIdAndUpdate(courseId, updateData, {
        new: true,
        runValidators: true,
      })
      .lean()
      .exec();

    return response(updatedCourse, messages.course.update.success);
  }

  async deleteCourse(courseId: Types.ObjectId) {
    const course = await this.courseModel.findById(courseId).lean().exec();

    if (!course) {
      throw new NotFoundException(messages.course.notFound);
    }

    await this.courseModel.deleteOne({
      _id: courseId,
    });

    return response(null, messages.course.delete.success);
  }
}
