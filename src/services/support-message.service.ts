import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  SupportMessage,
  SupportMessageDocument,
} from 'src/schemas/support-message.schema';
import {
  SupportConversation,
  SupportConversationDocument,
} from 'src/schemas/support-conversation.schema';
import { response } from 'src/libs/helpers/response';
import { messages } from 'src/libs/helpers/messages';
import { uploadToCloudinary } from 'src/libs/cloudinary';
import { assertOwnerOrAdmin } from 'src/libs/helpers/assert-owner-admin';
import { assertSupportConversationAccess } from 'src/libs/helpers/assert-support-conversation-access';
import { AuthUser } from 'src/types/auth.user';
import { UserRole } from 'src/enums/user.enum';
import { NotificationService } from './notification.service';
import { User, UserDocument } from 'src/schemas/user.schema';
import { NotificationType } from 'src/enums/notification.enum';

@Injectable()
export class SupportMessageService {
  constructor(
    @InjectModel(SupportMessage.name)
    private readonly supportMessageModel: Model<SupportMessageDocument>,

    @InjectModel(SupportConversation.name)
    private readonly supportConversationModel: Model<SupportConversationDocument>,

    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly notificationService: NotificationService,
  ) {}

  async sendMessage(
    authUser: AuthUser,
    conversationId: Types.ObjectId,
    message?: string,
    files?: Express.Multer.File[],
  ) {
    if ((!message || message.trim() === '') && files?.length === 0) {
      throw new BadRequestException(
        messages.supportMessage.send.requiredFields,
      );
    }

    const conversation =
      await this.supportConversationModel.findById(conversationId);

    if (!conversation) {
      throw new NotFoundException(messages.supportConversation.notFound);
    }

    assertSupportConversationAccess({
      studentId: conversation.studentId.toString(),
      authUser,
    });

    const uploadResults = files?.length
      ? await Promise.all(
          files.map((file) =>
            uploadToCloudinary(file, 'support/messages', 'raw'),
          ),
        )
      : [];

    const attachments = uploadResults.map((upload) => upload.secure_url);

    const newMessage = await this.supportMessageModel.create({
      conversationId: new Types.ObjectId(conversation._id),
      senderId: new Types.ObjectId(authUser._id),
      message: message?.trim() || '',
      attachments,
      isRead: false,
    });

    await newMessage.populate('senderId', 'fullname avatar role');

    conversation.lastMessage =
      message?.trim() || (attachments.length > 0 ? 'مرفق' : '');

    conversation.lastMessageSenderId = authUser._id;

    if (authUser?.role === UserRole.STUDENT) {
      const supports = await this.userModel.find({
        role: UserRole.SUPPORT,
      });

      await Promise.all(
        supports.map((support) =>
          this.notificationService.createNotification({
            receiverId: support._id,
            senderId: authUser._id,
            type: NotificationType.SUPPORT_MESSAGE,
            targetId: conversation._id,
            isRead: false,
            link: `/chat-support/${conversation._id}`,
          }),
        ),
      );
    }

    await conversation.save();

    return response(newMessage, messages.supportMessage.send.success);
  }

  async getMessages(conversationId: Types.ObjectId, authUser: AuthUser) {
    const conversation =
      await this.supportConversationModel.findById(conversationId);

    if (!conversation) {
      throw new NotFoundException(messages.supportConversation.notFound);
    }

    assertSupportConversationAccess({
      studentId: conversation.studentId.toString(),
      authUser,
    });

    const messagesList = await this.supportMessageModel
      .find({
        conversationId: new Types.ObjectId(conversationId),
      })
      .populate('senderId', 'fullname avatar role')
      .sort({
        createdAt: 1,
      })
      .lean()
      .exec();

    return response(messagesList, null);
  }

  async markAsRead(conversationId: Types.ObjectId, authUser: AuthUser) {
    const conversation =
      await this.supportConversationModel.findById(conversationId);

    if (!conversation) {
      throw new NotFoundException(messages.supportConversation.notFound);
    }

    assertSupportConversationAccess({
      studentId: conversation.studentId.toString(),
      authUser,
    });

    await this.supportMessageModel.updateMany(
      {
        conversationId,
        senderId: {
          $ne: authUser._id,
        },
        isRead: false,
      },
      {
        $set: {
          isRead: true,
        },
      },
    );

    return response(null, messages.supportMessage.markAsRead.read);
  }

  async deleteMessage(authUser: AuthUser, messageId: Types.ObjectId) {
    const message = await this.supportMessageModel.findById(messageId);

    if (!message) {
      throw new NotFoundException(messages.supportMessage.notFound);
    }

    assertOwnerOrAdmin({
      ownerId: message.senderId.toString(),
      authUser,
      message: messages.supportMessage.unauthorized,
    });

    await this.supportMessageModel.deleteOne({
      _id: messageId,
    });

    return response(null, messages.supportMessage.delete.success);
  }

  async getUnreadCount(authUser: AuthUser) {
    let conversationIds: Types.ObjectId[] = [];

    if (authUser.role === UserRole.STUDENT) {
      const conversations = await this.supportConversationModel
        .find({
          studentId: authUser._id,
        })
        .select('_id')
        .lean();

      conversationIds = conversations.map((conversation) => conversation._id);
    } else {
      const conversations = await this.supportConversationModel
        .find()
        .select('_id')
        .lean();

      conversationIds = conversations.map((conversation) => conversation._id);
    }

    const count = await this.supportMessageModel.countDocuments({
      conversationId: {
        $in: conversationIds,
      },
      senderId: {
        $ne: authUser._id,
      },
      isRead: false,
    });

    return response(
      {
        count,
      },
      null,
    );
  }
}
