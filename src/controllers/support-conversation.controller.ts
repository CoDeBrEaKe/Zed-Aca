import {
  Controller,
  Get,
  Post,
  Req,
  Query,
  UseGuards,
  UseInterceptors,
  Param,
  Patch,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { Roles } from 'src/decorators/roles.decorator';
import { SupportConversationStatus } from 'src/enums/support-conversation.enum';
import { UserRole } from 'src/enums/user.enum';
import { AuthGuard } from 'src/guards/auth.guard';
import { RolesGuard } from 'src/guards/roles.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { SupportConversationService } from 'src/services/support-conversation.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/support-conversations')
@UseGuards(AuthGuard, RolesGuard, VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class SupportConversationController {
  constructor(
    private readonly supportConversationService: SupportConversationService,
  ) {}

  @Post()
  @Roles(UserRole.STUDENT)
  createConversation(@Req() req: RequestWithUser) {
    return this.supportConversationService.createConversation(req.user._id);
  }

  @Get('my-conversations')
  getMyConversations(@Req() req: RequestWithUser) {
    return this.supportConversationService.getMyConversations(req.user._id);
  }

  @Get()
  @Roles(UserRole.SUPPORT, UserRole.ADMIN)
  getConversations(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: SupportConversationStatus,
  ) {
    return this.supportConversationService.getConversations(
      Number(page) || 1,
      Number(limit) || 20,
      status,
    );
  }

  @Get(':conversationId')
  getConversationById(
    @Param('conversationId') conversationId: Types.ObjectId,
    @Req() req: RequestWithUser,
  ) {
    return this.supportConversationService.getConversationById(
      conversationId,
      req.user,
    );
  }

  @Patch('close/:conversationId')
  @Roles(UserRole.ADMIN)
  closeConversation(
    @Req() req: RequestWithUser,
    @Param('conversationId') conversationId: Types.ObjectId,
  ) {
    return this.supportConversationService.closeConversation(
      req.user,
      conversationId,
    );
  }

  @Patch('reopen/:conversationId')
  @Roles(UserRole.ADMIN)
  reopenConversation(@Param('conversationId') conversationId: Types.ObjectId) {
    return this.supportConversationService.reopenConversation(conversationId);
  }
}
