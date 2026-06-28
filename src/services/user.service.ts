import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserRole, VerificationStatus } from 'src/enums/user.enum';
import  { uploadToCloudinary } from 'src/libs/cloudinary';
import { messages } from 'src/libs/helpers/messages';
import { response } from 'src/libs/helpers/response';
import { User, UserDocument } from 'src/schemas/user.schema';
import { AuthUser } from 'src/types/auth.user';
import { NotificationService } from './notification.service';
import { NotificationType } from 'src/enums/notification.enum';
import { UserCleanUpService } from './user-clean-up.service';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly notificationService: NotificationService,
    private readonly userCleanUpService: UserCleanUpService,
  ) {}

  async getUsers(userId: Types.ObjectId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const users = await this.userModel
      .find({ _id: { $ne: userId } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();

    return response(users, null);
  }

  async getUserById(id: Types.ObjectId) {
    const user = await this.userModel.findById(id).lean().exec();
    if (!user) {
      throw new NotFoundException(messages.auth.currentUser.notFound);
    }
    return response(user, null);
  }

  async deleteUserById(admin: AuthUser, id: Types.ObjectId) {
    if (!admin || admin.role !== UserRole.ADMIN) {
      throw new ForbiddenException(messages.user.delete.forbidden);
    }

    const user = await this.userModel.findById(id).lean().exec();
    if (!user) {
      throw new NotFoundException(messages.auth.currentUser.notFound);
    }

    await this.userCleanUpService.cleanup(id);

    await this.userModel.deleteOne({ _id: id }).exec();

    return response(null, messages.user.delete.success);
  }

  async updateAvatar(authUser: AuthUser, avatar: Express.Multer.File) {
    if (!avatar) {
      throw new BadRequestException(messages.user.avatar.fileRequired);
    }

    const upload = await uploadToCloudinary(avatar, 'users/avatars', 'image');

    const updatedProfile = await this.userModel.findOneAndUpdate(
      { _id: authUser._id },
      {
        $set: {
          avatar: upload.secure_url,
        },
      },
      {
        new: true,
        upsert: true,
      },
    );

    return response(updatedProfile, messages.user.updateProfile.success);
  }

  async updateUserRole(
    authUser: AuthUser,
    userId: Types.ObjectId,
    newRole: UserRole,
  ) {
    const admin = await this.userModel.findById(authUser._id).lean().exec();

    if (!admin || admin.role !== UserRole.ADMIN) {
      throw new ForbiddenException(messages.user.updateRole.forbidden);
    }

    const allowedRoles = [UserRole.STUDENT, UserRole.TEACHER, UserRole.SUPPORT];

    if (!allowedRoles.includes(newRole)) {
      throw new BadRequestException(messages.user.updateRole.invalidRole);
    }

    const user = await this.userModel
      .findByIdAndUpdate(userId, { role: newRole }, { new: true })
      .lean()
      .exec();

    if (!user) {
      throw new NotFoundException(messages.auth.currentUser.notFound);
    }

    return response(user, messages.user.updateRole.success);
  }

  async uploadIdentity(
    authUser: AuthUser,
    files: {
      idCardImage?: Express.Multer.File[];
      selfieImage?: Express.Multer.File[];
    },
  ) {
    const user = await this.userModel.findById(authUser._id).lean().exec();

    if (!user) {
      throw new NotFoundException(messages.auth.currentUser.notFound);
    }

    if (!files.idCardImage || !files.selfieImage) {
      throw new BadRequestException(messages.user.identity.requiredFiles);
    }

    if (user.verificationStatus === VerificationStatus.VERIFIED) {
      throw new BadRequestException(messages.user.identity.alreadyVerified);
    }

    const idCard = await uploadToCloudinary(files.idCardImage[0], 'kyc', 'image');
    const selfie = await uploadToCloudinary(files.selfieImage[0], 'kyc', 'image');

    const updatedUser = await this.userModel.findByIdAndUpdate(
      authUser._id,
      {
        $set: {
          idCardImage: idCard.secure_url,
          selfieImage: selfie.secure_url,
          verificationStatus: VerificationStatus.PENDING,
        },
      },
      { new: true },
    );

    if (!updatedUser) {
      throw new NotFoundException(messages.auth.currentUser.notFound);
    }

    const admins = await this.userModel
      .find({ role: UserRole.ADMIN })
      .select('_id')
      .lean();

    await Promise.all(
      admins.map((admin) =>
        this.notificationService.createNotification({
          receiverId: admin._id,
          senderId: authUser._id,
          type: NotificationType.IDENTITY_VERIFICATION,
          targetId: updatedUser._id,
          isRead: false,
        }),
      ),
    );

    return response(updatedUser, messages.user.identity.success);
  }

  async getVerificationRequests(admin: AuthUser) {
    if (admin.role !== UserRole.ADMIN) {
      throw new ForbiddenException(messages.user.updateRole.forbidden);
    }

    const requests = await this.userModel
      .find({ verificationStatus: VerificationStatus.PENDING })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return response(requests, null);
  }

  async verifyUser(
    admin: AuthUser,
    userId: Types.ObjectId,
    status: VerificationStatus,
  ) {
    if (admin.role !== UserRole.ADMIN) {
      throw new ForbiddenException(messages.user.updateRole.forbidden);
    }

    const allowed = [VerificationStatus.VERIFIED, VerificationStatus.REJECTED];

    if (!allowed.includes(status)) {
      throw new BadRequestException(messages.user.verification.invalidStatus);
    }

    const updateData = {
      verificationStatus: status,
      isVerified: false,
    };

    if (status === VerificationStatus.VERIFIED) {
      updateData.isVerified = true;
    }

    const user = await this.userModel
      .findByIdAndUpdate(userId, updateData, { new: true })
      .lean()
      .exec();
    if (!user) {
      throw new NotFoundException(messages.auth.currentUser.notFound);
    }

    await this.notificationService.createNotification({
      receiverId: user._id,
      senderId: admin._id,
      type: NotificationType.IDENTITY_VERIFICATION,
      targetId: user._id,
      isRead: false,
      link: `/profile`,
    });

    return response(user, messages.user.verification.success);
  }
}
