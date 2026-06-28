import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { XP, XPDocument } from 'src/schemas/xp.schema';
import { UserStats, UserStatsDocument } from 'src/schemas/user-stats.schema';
import { response } from 'src/libs/helpers/response';

@Injectable()
export class XPService {
  constructor(
    @InjectModel(XP.name)
    private readonly xpModel: Model<XPDocument>,

    @InjectModel(UserStats.name)
    private readonly userStatsModel: Model<UserStatsDocument>,
  ) {}

  async addXP(userId: Types.ObjectId, amount: number, reason: string) {
    await this.xpModel.create({
      userId,
      amount,
      reason,
    });

    const stats = await this.userStatsModel.findOne({ userId: userId });

    if (!stats) {
      throw new NotFoundException('User stats not found');
    }

    stats.xp += amount;

    stats.level = Math.floor(stats.xp / 100) + 1;

    await stats.save();

    return response(stats, null);
  }

  async getUserXPHistory(userId: Types.ObjectId) {
    const history = await this.xpModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return response(history, null);
  }

  async getLeaderboard(limit = 10) {
    const leaderboard = await this.userStatsModel
      .find()
      .sort({ xp: -1 })
      .limit(limit)
      .populate('userId', 'fullname avatar')
      .lean()
      .exec();

    return response(leaderboard, null);
  }
}
