import {
  Controller,
  Param,
  Post,
  Req,
  Body,
  UseGuards,
  UseInterceptors,
  Get,
  Put,
  Delete,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { Roles } from 'src/decorators/roles.decorator';
import { UserRole } from 'src/enums/user.enum';
import { AuthGuard } from 'src/guards/auth.guard';
import { RolesGuard } from 'src/guards/roles.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { TeacherReplyService } from 'src/services/teacher-reply.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/teacher-replies')
@UseGuards(AuthGuard, RolesGuard, VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class TeacherReplyController {
  constructor(private readonly teacherReplyService: TeacherReplyService) {}

  @Post(':commentId')
  @Roles(UserRole.TEACHER)
  createReply(
    @Req() req: RequestWithUser,
    @Param('commentId') commentId: Types.ObjectId,
    @Body('message') message: string,
  ) {
    return this.teacherReplyService.createReply(
      req.user._id,
      commentId,
      message,
    );
  }

  @Get(':commentId')
  getReplyByComment(@Param('commentId') commentId: Types.ObjectId) {
    return this.teacherReplyService.getReplyByComment(commentId);
  }

  @Put(':replyId')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  updateReply(
    @Req() req: RequestWithUser,
    @Param('replyId') replyId: Types.ObjectId,
    @Body('message') message: string,
  ) {
    return this.teacherReplyService.updateReply(req.user, replyId, message);
  }

  @Delete(':replyId')
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  deleteReply(
    @Req() req: RequestWithUser,
    @Param('replyId') replyId: Types.ObjectId,
  ) {
    return this.teacherReplyService.deleteReply(req.user, replyId);
  }
}
