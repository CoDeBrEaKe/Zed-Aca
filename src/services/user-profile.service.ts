import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { messages } from 'src/libs/helpers/messages';
import { response } from 'src/libs/helpers/response';
import { sanitizeUser } from 'src/libs/helpers/sanitizeUser';
import {
  UserProfile,
  UserProfileDocument,
} from 'src/schemas/user-profile.schema';
import { UserStats, UserStatsDocument } from 'src/schemas/user-stats.schema';
import { User, UserDocument } from 'src/schemas/user.schema';
import { AuthUser } from 'src/types/auth.user';

@Injectable()
export class UserProfileService {
  constructor(
    @InjectModel(UserProfile.name)
    private readonly userProfileModel: Model<UserProfileDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(UserStats.name)
    private readonly userStatsModel: Model<UserStatsDocument>,
  ) {}

  async getProfile(userId: Types.ObjectId) {
    const user = await this.userModel.findById(userId).lean();

    if (!user) {
      throw new NotFoundException(messages.user.notFound);
    }

    const profile = await this.userProfileModel.findOne({ userId }).lean();
    const stats = await this.userStatsModel.findOne({ userId });

    return response(
      {
        user: sanitizeUser(user),
        profile,
        stats,
      },
      null,
    );
  }
  async getMyProfile(userId: Types.ObjectId) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException(messages.user.notFound);

    let profile = await this.userProfileModel.findOne({ userId });

    if (!profile) {
      profile = await this.userProfileModel.create({
        userId,
        bio: '',
        country: '',
        social: {
          website: '',
          github: '',
          linkedin: '',
          twitter: '',
          instagram: '',
          youtube: '',
        },
      });
    }

    let stats = await this.userStatsModel.findOne({ userId }).lean();

    if (!stats) {
      stats = await this.userStatsModel.create({
        userId,
        xp: 0,
        level: 1,
        completedCourses: 0,
        completedLessons: 0,
        certificatesCount: 0,
      });
    }

    return response(
      {
        user: sanitizeUser(user),
        profile,
        stats,
      },
      null,
    );
  }

  async updateProfile(authUser: AuthUser, data: UserProfile) {
    let socialParsed: UserProfile['social'] | null = null;

    if (data.social) {
      if (typeof data.social === 'string') {
        try {
          socialParsed = JSON.parse(data.social);
        } catch {
          socialParsed = null;
        }
      } else if (typeof data.social === 'object') {
        socialParsed = data.social;
      }
    }

    let profile = await this.userProfileModel.findOne({
      userId: authUser._id,
    });

    if (!profile) {
      profile = await this.userProfileModel.create({
        userId: authUser._id,
        bio: '',
        country: '',
        social: {
          website: '',
          github: '',
          linkedin: '',
          twitter: '',
          instagram: '',
          youtube: '',
        },
      });
    }

    const updatedData: any = {};

    if (data.username) {
      const existingUsername = await this.userProfileModel.findOne({
        username: data.username.trim().toLowerCase(),
        userId: { $ne: authUser._id },
      });

      if (existingUsername) {
        throw new BadRequestException(messages.user.username.alreadyExists);
      }

      updatedData.username = data.username.trim().toLowerCase();
    }

    if (data.bio !== undefined) {
      updatedData.bio = data.bio;
    }

    if (data.country !== undefined) {
      updatedData.country = data.country;
    }

    if (socialParsed) {
      const existingSocial =
        (profile.social as any)?.toObject?.() || profile.social || {};

      updatedData.social = {
        website: socialParsed.website ?? existingSocial.website ?? '',
        github: socialParsed.github ?? existingSocial.github ?? '',
        linkedin: socialParsed.linkedin ?? existingSocial.linkedin ?? '',
        twitter: socialParsed.twitter ?? existingSocial.twitter ?? '',
        instagram: socialParsed.instagram ?? existingSocial.instagram ?? '',
        youtube: socialParsed.youtube ?? existingSocial.youtube ?? '',
      };
    }

    const updatedProfile = await this.userProfileModel.findOneAndUpdate(
      { userId: authUser._id },
      { $set: updatedData },
      { new: true, upsert: true },
    );

    console.log(updatedProfile);

    return response(updatedProfile, messages.user.updateProfile.success);
  }

  async checkUsername(username: string) {
    const exists = await this.userProfileModel.exists({
      username: username.trim().toLowerCase(),
    });

    return response(
      {
        exists: !!exists,
      },
      null,
    );
  }
}
