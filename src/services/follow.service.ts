import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { messages } from 'src/libs/helpers/messages';
import { response } from 'src/libs/helpers/response';
import { Follow, FollowDocument } from 'src/schemas/follow.schema';
import { NotificationService } from './notification.service';
import { NotificationType } from 'src/enums/notification.enum';

@Injectable()
export class FollowService {
  constructor(
    @InjectModel(Follow.name)
    private readonly followModel: Model<FollowDocument>,

    private readonly notificationService: NotificationService,
  ) {}

  async followUser(follower: Types.ObjectId, following: Types.ObjectId) {
    if (follower === following) {
      throw new BadRequestException(messages.follow.followUser.yourself);
    }

    const exists = await this.followModel.findOne({
      follower,
      following,
    });

    if (exists) {
      throw new BadRequestException(messages.follow.followUser.already);
    }

    const follow = await this.followModel.create({
      follower,
      following,
      isFollowing: true,
    });

    await this.notificationService.createNotification({
      receiverId: follow.following,
      senderId: follow.follower,
      type: NotificationType.FOLLOW,
      targetId: follow._id,
      isRead: false,
    });

    return response(follow, messages.follow.followUser.success);
  }

  async unFollowUser(follower: Types.ObjectId, following: Types.ObjectId) {
    const result = await this.followModel.deleteOne({
      follower,
      following,
    });

    if (result.deletedCount === 0) {
      throw new NotFoundException(messages.follow.unFollowUser.notFound);
    }

    return response(null, messages.follow.unFollowUser.success);
  }

  async isFollowing(follower: Types.ObjectId, following: Types.ObjectId) {
    const follow = await this.followModel.findOne({
      follower,
      following,
    });

    return response(
      {
        isFollowing: !!follow,
      },
      null,
    );
  }
  async getFollowers(userId: Types.ObjectId) {
    const followers = await this.followModel
      .find({ following: userId })
      .populate('follower', 'fullname avatar')
      .lean();

    return response(followers, null);
  }

  async getFollowing(userId: Types.ObjectId) {
    const following = await this.followModel
      .find({ follower: userId })
      .populate('following', 'fullname avatar')
      .lean();

    return response(following, null);
  }

  async getFollowersCount(userId: Types.ObjectId) {
    const counts = await this.followModel.countDocuments({ following: userId });
    return response(counts, null);
  }

  async getFollowingCount(userId: Types.ObjectId) {
    const counts = await this.followModel.countDocuments({ follower: userId });
    return response(counts, null);
  }
}
