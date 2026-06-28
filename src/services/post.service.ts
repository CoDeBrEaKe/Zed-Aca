import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post, PostDocument } from 'src/schemas/post.schema';
import { response } from 'src/libs/helpers/response';
import { messages } from 'src/libs/helpers/messages';
import { uploadToCloudinary } from 'src/libs/cloudinary';
import { assertOwnerOrAdmin } from 'src/libs/helpers/assert-owner-admin';
import { AuthUser } from 'src/types/auth.user';
import { Follow, FollowDocument } from 'src/schemas/follow.schema';
import { NotificationService } from './notification.service';
import { NotificationType } from 'src/enums/notification.enum';

@Injectable()
export class PostService {
  constructor(
    @InjectModel(Post.name)
    private readonly postModel: Model<PostDocument>,
    @InjectModel(Follow.name)
    private readonly followModel: Model<FollowDocument>,

    private readonly notificationService: NotificationService,
  ) {}

  async createPost(
    userId: Types.ObjectId,
    content: string,
    files: Express.Multer.File[],
  ) {
    if (!content || !content.trim()) {
      throw new BadRequestException(messages.post.create.contentRequired);
    }

    if (!files || files.length === 0) {
      throw new BadRequestException(messages.post.create.imagesRequired);
    }

    if (files.length > 5) {
      throw new BadRequestException(messages.post.imagesLimit);
    }

    const uploadResults = await Promise.all(
      files.map((file) => uploadToCloudinary(file, 'posts/images', 'image')),
    );

    const images = uploadResults.map((file) => file.secure_url);

    const post = await this.postModel.create({
      userId,
      content,
      images,
    });

    const followers = await this.followModel.find({
      followingId: userId,
    });

    await Promise.all(
      followers.map((f) =>
        this.notificationService.createNotification({
          receiverId: f.follower,
          senderId: userId,
          type: NotificationType.POST,
          targetId: post._id,
          isRead: false,
        }),
      ),
    );

    return response(post, messages.post.create.success);
  }

  async getPosts(page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const posts = await this.postModel
      .find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();

    return response(posts, null);
  }

  async getPostById(postId: Types.ObjectId) {
    const post = await this.postModel.findById(postId);

    if (!post) {
      throw new NotFoundException(messages.post.notFound);
    }

    return response(post, null);
  }

  async updatePost(
    postId: Types.ObjectId,
    authUser: AuthUser,
    content?: string,
    files?: Express.Multer.File[],
  ) {
    const post = await this.postModel.findById(postId);

    if (!post) {
      throw new NotFoundException(messages.post.notFound);
    }

    assertOwnerOrAdmin({
      ownerId: post.userId.toString(),
      authUser,
      message: messages.post.unauthorized,
    });

    if (content !== undefined) {
      if (!content || !content.trim()) {
        throw new BadRequestException(messages.post.create.contentRequired);
      }
    }

    let uploadedImages: string[] | undefined;

    if (files && files.length > 0) {
      if (files.length > 5) {
        throw new BadRequestException(messages.post.imagesLimit);
      }

      const uploadResults = await Promise.all(
        files.map((file) => uploadToCloudinary(file, 'posts/images', 'image')),
      );

      uploadedImages = uploadResults.map((f) => f.secure_url);
    }

    const updatePayload: any = {};

    if (content !== undefined) {
      updatePayload.content = content;
    }

    if (uploadedImages) {
      updatePayload.images = uploadedImages;
    }

    const updatedPost = await this.postModel.findByIdAndUpdate(
      postId,
      { $set: updatePayload },
      { new: true, runValidators: true },
    );

    return response(updatedPost, messages.post.update.success);
  }

  async deletePost(postId: Types.ObjectId, authUser: AuthUser) {
    const post = await this.postModel.findById(postId);

    if (!post) {
      throw new NotFoundException(messages.post.notFound);
    }

    assertOwnerOrAdmin({
      ownerId: post.userId.toString(),
      authUser,
      message: messages.post.unauthorized,
    });

    await this.postModel.deleteOne({ _id: postId });

    return response(null, messages.post.delete.success);
  }
}
