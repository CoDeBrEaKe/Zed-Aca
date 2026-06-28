import {
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Put,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { AuthGuard } from 'src/guards/auth.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { NotificationService } from 'src/services/notification.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/notifications')
@UseGuards(AuthGuard)
@UseInterceptors(ResponseInterceptor)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get('my-notifications')
  getUserNotifications(@Req() req: RequestWithUser) {
    console.log('Authenticated User:', req.user._id);
    return this.notificationService.getUserNotifications(req.user._id);
  }

  @Get('count')
  getUnreadCount(@Req() req: RequestWithUser) {
    return this.notificationService.getUnreadCount(req.user._id);
  }

  @Patch(':notificationId')
  markAsRead(@Param('notificationId') notificationId: Types.ObjectId) {
    return this.notificationService.markAsRead(notificationId);
  }

  @Put()
  markAllAsRead(@Req() req: RequestWithUser) {
    return this.notificationService.markAllAsRead(req.user._id);
  }

  @Delete(':notificationId')
  deleteNotification(
    @Req() req: RequestWithUser,
    @Param('notificationId') notificationId: Types.ObjectId,
  ) {
    return this.notificationService.deleteNotification(
      req.user,
      notificationId,
    );
  }
}
