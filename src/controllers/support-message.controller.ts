import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Types } from 'mongoose';
import { AuthGuard } from 'src/guards/auth.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { SupportMessageService } from 'src/services/support-message.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/support-messages')
@UseGuards(AuthGuard, VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class SupportMessageController {
  constructor(private readonly supportMessage: SupportMessageService) {}

  @Post('send/:conversationId')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'file', maxCount: 5 }]))
  sendMessage(
    @Req() req: RequestWithUser,
    @Param('conversationId') conversationId: Types.ObjectId,
    @Body('message') message: string,
    @UploadedFiles() files?: { file: Express.Multer.File[] },
  ) {
    return this.supportMessage.sendMessage(
      req.user,
      conversationId,
      message,
      files?.file || [],
    );
  }

  @Get(':conversationId')
  getMessages(
    @Param('conversationId') conversationId: Types.ObjectId,
    @Req() req: RequestWithUser,
  ) {
    return this.supportMessage.getMessages(conversationId, req.user);
  }

  @Put(':conversationId')
  markAsRead(
    @Param('conversationId') conversationId: Types.ObjectId,
    @Req() req: RequestWithUser,
  ) {
    return this.supportMessage.markAsRead(conversationId, req.user);
  }

  @Delete(':messageId')
  deleteMessage(
    @Req() req: RequestWithUser,
    @Param('messageId') messageId: Types.ObjectId,
  ) {
    return this.supportMessage.deleteMessage(req.user, messageId);
  }

  @Get('un-read')
  getUnreadCount(@Req() req: RequestWithUser) {
    return this.supportMessage.getUnreadCount(req.user);
  }
}
