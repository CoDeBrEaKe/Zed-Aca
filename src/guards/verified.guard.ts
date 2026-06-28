import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from 'src/schemas/user.schema';

@Injectable()
export class VerifiedGuard implements CanActivate {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const userFromToken = request.user;

    if (!userFromToken) {
      throw new ForbiddenException('Unauthorized');
    }

    const user = await this.userModel
      .findById(userFromToken._id)
      .select('isVerified verificationStatus')
      .lean();

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    if (!user.isVerified) {
      throw new ForbiddenException('يجب توثيق الحساب أولاً');
    }

    return true;
  }
}
