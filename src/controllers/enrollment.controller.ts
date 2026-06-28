import {
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { AuthGuard } from 'src/guards/auth.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { EnrollmentService } from 'src/services/enrollment.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/enrollments')
@UseGuards(AuthGuard, VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  @Post(':courseId')
  enroll(
    @Req() req: RequestWithUser,
    @Param('courseId') courseId: Types.ObjectId,
  ) {
    return this.enrollmentService.enroll(req.user._id, courseId);
  }

  @Get()
  getMyCourses(@Req() req: RequestWithUser) {
    return this.enrollmentService.getMyCourses(req.user._id);
  }

  @Put(':courseId/:lessonId')
  completeLesson(
    @Req() req: RequestWithUser,
    @Param('courseId') courseId: Types.ObjectId,
    @Param('lessonId') lessonId: Types.ObjectId,
  ) {
    return this.enrollmentService.completeLesson(
      req.user._id,
      courseId,
      lessonId,
    );
  }

  @Get(':courseId/is-enrolled')
  isEnrolled(
    @Req() req: RequestWithUser,
    @Param('courseId') courseId: Types.ObjectId,
  ) {
    return this.enrollmentService.isEnrolled(req.user._id, courseId);
  }
}
