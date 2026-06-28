import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { Roles } from 'src/decorators/roles.decorator';
import { CreateCommentDTO } from 'src/dtos/comment/create-comment.dto';
import { UserRole } from 'src/enums/user.enum';
import { AuthGuard } from 'src/guards/auth.guard';
import { RolesGuard } from 'src/guards/roles.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { CommentService } from 'src/services/comment.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/comments')
@UseGuards(AuthGuard, RolesGuard, VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Post(':lessonId')
  @Roles(UserRole.STUDENT)
  createComment(
    @Req() req: RequestWithUser,
    @Param('lessonId') lessonId: Types.ObjectId,
    @Body() data: CreateCommentDTO,
  ) {
    return this.commentService.createComment(
      req.user._id,
      lessonId,
      data.message,
    );
  }

  @Get(':lessonId')
  getComments(@Param('lessonId') lessonId: Types.ObjectId) {
    return this.commentService.getComments(lessonId);
  }


  @Delete(':commentId')
  deleteComment(
    @Param('commentId') commentId: Types.ObjectId,
    @Req() req: RequestWithUser,
  ) {
    return this.commentService.deleteComment(commentId, req.user);
  }
}
