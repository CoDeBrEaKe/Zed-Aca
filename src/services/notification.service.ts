import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { NotificationGateway } from 'src/gateways/notification.gateway';
import { assertOwnerOrAdmin } from 'src/libs/helpers/assert-owner-admin';
import { messages } from 'src/libs/helpers/messages';
import { response } from 'src/libs/helpers/response';
import {
  Notification,
  NotificationDocument,
} from 'src/schemas/notification.schema';
import { AuthUser } from 'src/types/auth.user';

@Injectable()
export class NotificationService {
  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>,

    private readonly notificationGateway: NotificationGateway,
  ) {}

  async createNotification(data: Notification) {
    if (data.receiverId === data.senderId) return;

    const notification = await this.notificationModel.create({
      receiverId: new Types.ObjectId(data.receiverId),
      senderId: new Types.ObjectId(data.senderId),
      type: data.type,
      targetId: data.targetId,
      isRead: false,
      link: data.link,
    });

    this.notificationGateway.sendNotification({
      receiverId: notification.receiverId.toString(),
      event: 'receive-notification',
      data: notification,
    });

    return response(notification, null);
  }
  async getUserNotifications(userId: Types.ObjectId) {
    const notifications = await this.notificationModel
      .find({ receiverId: new Types.ObjectId(userId) })
      .populate('senderId', 'fullname role avatar')
      .sort({ createdAt: -1 })
      .exec();

    return response(notifications, null);
  }

  async getUnreadCount(userId: Types.ObjectId) {
    const count = await this.notificationModel.countDocuments({
      receiverId: userId,
      isRead: false,
    });

    return response(count, null);
  }

  async markAsRead(notificationId: Types.ObjectId) {
    const notification = await this.notificationModel
      .findOneAndUpdate(
        { _id: notificationId },
        { isRead: true },
        { new: true },
      )
      .lean()
      .exec();

    this.notificationGateway.sendNotification({
      receiverId: notification!.receiverId.toString(),
      event: 'notification-read',
      data: { notificationId },
    });

    return response(notification, null);
  }

  async markAllAsRead(userId: Types.ObjectId) {
    await this.notificationModel
      .updateMany({ receiverId: userId, isRead: false }, { isRead: true })
      .exec();

    this.notificationGateway.sendNotification({
      receiverId: userId.toString(),
      event: 'notification-all-read',
      data: {},
    });

    return response(null, messages.notification.allRead);
  }

  async deleteNotification(authUser: AuthUser, notificationId: Types.ObjectId) {
    const notification = await this.notificationModel
      .findById(notificationId)
      .exec();

    if (!notification) {
      throw new NotFoundException(messages.notification.notFound);
    }

    assertOwnerOrAdmin({
      ownerId: notification.receiverId.toString(),
      authUser,
      message: messages.notification.unauthorized,
    });

    await this.notificationModel.deleteOne({ _id: notificationId }).exec();

    this.notificationGateway.sendNotification({
      receiverId: notification.receiverId.toString(),
      event: 'notification-deleted',
      data: { notificationId },
    });

    return response(null, messages.notification.deletedSuccess);
  }
}
