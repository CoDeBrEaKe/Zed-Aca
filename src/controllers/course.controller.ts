import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Types } from 'mongoose';
import { Roles } from 'src/decorators/roles.decorator';
import { CreateCourseDto } from 'src/dtos/course/create-course.dto';
import { UpdateCourseDto } from 'src/dtos/course/update-course.dto';
import { UserRole } from 'src/enums/user.enum';
import { AuthGuard } from 'src/guards/auth.guard';
import { RolesGuard } from 'src/guards/roles.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { CourseService } from 'src/services/course.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/courses')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(ResponseInterceptor)
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Post()
  @UseGuards(VerifiedGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('thumbnail'))
  createCourse(
    @Req() req: RequestWithUser,
    @UploadedFile() thumbnail: Express.Multer.File,
    @Body() data: CreateCourseDto,
  ) {
    return this.courseService.createCourse(req.user._id, thumbnail, data);
  }

  @Get()
  getCourses() {
    return this.courseService.getCourses();
  }

  @Get(':courseId')
  getCourseById(@Param('courseId') courseId: Types.ObjectId) {
    return this.courseService.getCourseById(courseId);
  }

  @Get('slug/:slug')
  getCourseBySlug(@Param('slug') slug: string) {
    return this.courseService.getCourseBySlug(slug);
  }

  @Put(':courseId')
  @UseGuards(VerifiedGuard)
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('thumbnail'))
  updateCourse(
    @Param('courseId') courseId: Types.ObjectId,
    @Body() data: UpdateCourseDto,
    @UploadedFile() thumbnail: Express.Multer.File,
  ) {
    return this.courseService.updateCourse(courseId, data, thumbnail);
  }

  @Delete(':courseId')
  @UseGuards(VerifiedGuard)
  @Roles(UserRole.ADMIN)
  deleteCourse(@Param('courseId') courseId: Types.ObjectId) {
    return this.courseService.deleteCourse(courseId);
  }
}
