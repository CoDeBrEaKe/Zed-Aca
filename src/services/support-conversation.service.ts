import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  SupportConversation,
  SupportConversationDocument,
} from 'src/schemas/support-conversation.schema';
import { SupportConversationStatus } from 'src/enums/support-conversation.enum';
import { response } from 'src/libs/helpers/response';
import { messages } from 'src/libs/helpers/messages';
import { AuthUser } from 'src/types/auth.user';
import { assertSupportConversationAccess } from 'src/libs/helpers/assert-support-conversation-access';

@Injectable()
export class SupportConversationService {
  constructor(
    @InjectModel(SupportConversation.name)
    private readonly supportConversationModel: Model<SupportConversationDocument>,
  ) {}

  async createConversation(studentId: Types.ObjectId) {
    const existingConversation = await this.supportConversationModel.findOne({
      studentId,
    });

    if (existingConversation) {
      return response(
        existingConversation,
        messages.supportConversation.alreadyExists,
      );
    }

    const conversation = await this.supportConversationModel.create({
      studentId: new Types.ObjectId(studentId),
      status: SupportConversationStatus.OPEN,
      lastMessage: '',
    });

    return response(conversation, messages.supportConversation.create.success);
  }

  async getMyConversations(studentId: Types.ObjectId) {
    const conversations = await this.supportConversationModel
      .find({ studentId: new Types.ObjectId(studentId) })
      .sort({ updatedAt: -1 })
      .lean()
      .exec();

    return response(conversations, null);
  }

  async getConversations(
    page = 1,
    limit = 20,
    status?: SupportConversationStatus,
  ) {
    const skip = (page - 1) * limit;

    const filter = status ? { status } : {};

    const [conversations, total] = await Promise.all([
      this.supportConversationModel
        .find(filter)
        .populate('studentId', 'fullname avatar')
        .populate('lastMessageSenderId', 'fullname avatar role')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.supportConversationModel.countDocuments(filter),
    ]);

    return response(
      {
        items: conversations,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      null,
    );
  }

  async getConversationById(
    conversationId: Types.ObjectId,
    authUser: AuthUser,
  ) {
    const conversation = await this.supportConversationModel
      .findById(conversationId)
      .populate('studentId', 'fullname avatar')
      .populate('lastMessageSenderId', 'fullname avatar role');

    if (!conversation) {
      throw new NotFoundException(messages.supportConversation.notFound);
    }

    assertSupportConversationAccess({
      studentId: conversation.studentId,
      authUser,
    });

    return response(conversation, null);
  }

  async closeConversation(authUser: AuthUser, conversationId: Types.ObjectId) {
    const conversation =
      await this.supportConversationModel.findById(conversationId);

    if (!conversation) {
      throw new NotFoundException(messages.supportConversation.notFound);
    }

    if (conversation.status === SupportConversationStatus.CLOSED) {
      throw new BadRequestException(messages.supportConversation.alreadyClosed);
    }

    conversation.status = SupportConversationStatus.CLOSED;
    conversation.closedAt = new Date();
    conversation.closedBy = authUser._id;

    await conversation.save();

    return response(conversation, messages.supportConversation.close.success);
  }

  async reopenConversation(conversationId: Types.ObjectId) {
    const conversation =
      await this.supportConversationModel.findById(conversationId);

    if (!conversation) {
      throw new NotFoundException(messages.supportConversation.notFound);
    }

    conversation.status = SupportConversationStatus.OPEN;
    conversation.closedAt = null;
    conversation.closedBy = null;

    await conversation.save();

    return response(conversation, messages.supportConversation.reopen.success);
  }
}
