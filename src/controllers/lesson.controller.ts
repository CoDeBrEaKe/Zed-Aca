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
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Roles } from 'src/decorators/roles.decorator';
import { CreateOrUpdateLessonDTO } from 'src/dtos/lesson/create-update-lesson';
import { UserRole } from 'src/enums/user.enum';
import { AuthGuard } from 'src/guards/auth.guard';
import { RolesGuard } from 'src/guards/roles.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { Lesson } from 'src/schemas/lesson.schema';
import { LessonService } from 'src/services/lesson.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/lessons')
@UseGuards(AuthGuard, RolesGuard, VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class LessonController {
  constructor(private readonly lessonService: LessonService) {}

  @Post(':courseId')
  @Roles(UserRole.ADMIN)
  @UseInterceptors(
    FileInterceptor('video', {
      storage: diskStorage({
        destination: './uploads/videos',
        filename: (req, file, cb) => {
          const uniqueName =
            Date.now() +
            '-' +
            Math.round(Math.random() * 1e9) +
            extname(file.originalname);

          cb(null, uniqueName);
        },
      }),
      limits: {
        fileSize: 10 * 1024 * 1024 * 1024,
      },
    }),
  )
  createLesson(
    @Param('courseId') courseId: Types.ObjectId,
    @Body() data: CreateOrUpdateLessonDTO,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.lessonService.createLesson(courseId, data, file);
  }

  @Put(':lessonId')
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('video'))
  updateLesson(
    @Param('lessonId') lessonId: Types.ObjectId,
    @Body() data: Partial<Lesson>,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.lessonService.updateLesson(lessonId, data, file);
  }

  @Delete(':lessonId')
  @Roles(UserRole.ADMIN)
  deleteLesson(@Param('lessonId') lessonId: Types.ObjectId) {
    return this.lessonService.deleteLesson(lessonId);
  }

  @Get('course/:courseId')
  getLessonsByCourse(@Param('courseId') courseId: Types.ObjectId) {
    return this.lessonService.getLessonsByCourse(courseId);
  }

  @Get('lesson/:lessonId')
  getLessonById(
    @Param('lessonId') lessonId: Types.ObjectId,
    @Req() req: RequestWithUser,
  ) {
    return this.lessonService.getLessonById(lessonId, req.user);
  }
}
