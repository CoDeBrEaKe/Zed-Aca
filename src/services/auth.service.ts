import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from 'src/schemas/user.schema';
import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { UserRole } from 'src/enums/user.enum';
import { TokenService } from 'src/token/token.service';
import { response } from 'src/libs/helpers/response';
import { sanitizeUser } from 'src/libs/helpers/sanitizeUser';
import { messages } from 'src/libs/helpers/messages';
import { Follow, FollowDocument } from 'src/schemas/follow.schema';
import { SignUpDTO } from 'src/dtos/auth/sign-up.dto';
import { LoginDTO } from 'src/dtos/auth/login.dto';
import { UserStats, UserStatsDocument } from 'src/schemas/user-stats.schema';
import { ForgotPasswordDto } from 'src/dtos/auth/forgot-password.dto';
import { VerifyResetCodeDto } from 'src/dtos/auth/verify-reset-code.dto';
import { ResetPasswordDto } from 'src/dtos/auth/reset-password.dto';
import { MailService } from 'src/services/mail.service';
import { randomInt } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(UserStats.name)
    private readonly userStatsModel: Model<UserStatsDocument>,
    @InjectModel(Follow.name)
    private readonly followModel: Model<FollowDocument>,
    private readonly tokenService: TokenService,
    private readonly mailService: MailService,
  ) {}

  private getCookieOptions(isLogout = false) {
    return {
      httpOnly: true,
      secure: false, // localhost : false, production : true
      sameSite: 'lax' as const, // localhost : lax, production : none
      maxAge: isLogout ? 0 : 365 * 24 * 60 * 60 * 1000,
    };
  }

  async signup(data: SignUpDTO, res: Response) {
    const { fullname, email, password } = data;

    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new BadRequestException(messages.auth.signup.emailInUse);
    }

    const hashed = await bcrypt.hash(password, 12);

    const newUser = await this.userModel.create({
      fullname,
      email,
      password: hashed,
      role: UserRole.STUDENT,
      avatar:
        'https://res.cloudinary.com/dgagbheuj/image/upload/v1763194734/avatar-default-image_yc4xy4.jpg',
    });

    await this.userStatsModel.create({
      userId: newUser._id,
      xp: 0,
      level: 1,
      completedCourses: 0,
      completedLessons: 0,
      certificatesCount: 0,
    });

    const admin = await this.userModel.findOne({
      role: UserRole.ADMIN,
    });

    if (admin) {
      await this.followModel.create({
        follower: new Types.ObjectId(newUser._id),
        following: new Types.ObjectId(admin._id),
        isFollowing: true,
      });
    }

    const token = this.tokenService.generateToken({
      _id: newUser._id.toString(),
      role: newUser.role,
    });

    res.cookie('token', token, this.getCookieOptions());

    const safeUser = sanitizeUser(newUser);

    return response(safeUser, messages.auth.signup.success);
  }

  async login(data: LoginDTO, res: Response) {
    const { email, password } = data;

    const user = await this.userModel.findOne({ email });

    if (!user) {
      throw new BadRequestException(messages.auth.login.notRegistered);
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new BadRequestException(messages.auth.login.wrongPassword);
    }

    const token = this.tokenService.generateToken({
      _id: user._id.toString(),
      role: user.role,
    });

    res.cookie('token', token, this.getCookieOptions());

    const safeUser = sanitizeUser(user);

    return response(safeUser, messages.auth.login.success);
  }

  async logout(res: Response) {
    res.clearCookie('token', this.getCookieOptions(true));

    return response(null, messages.auth.logout.success);
  }

  async getCurrentUser(userId: Types.ObjectId) {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new BadRequestException(messages.auth.currentUser.notFound);
    }

    const safeUser = sanitizeUser(user);

    return response(safeUser, null);
  }

  async forgotPassword(data: ForgotPasswordDto) {
    const { email } = data;

    const user = await this.userModel.findOne({ email });

    // Don't reveal whether the email exists (prevents user enumeration)
    if (!user) {
      return response(null, messages.auth.forgotPassword.sent);
    }

    const code = randomInt(100000, 1000000).toString();
    const hashedCode = await bcrypt.hash(code, 12);

    user.resetPasswordCode = hashedCode;
    user.resetPasswordExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await this.mailService.sendResetPasswordCode(email, code);

    return response(null, messages.auth.forgotPassword.sent);
  }

  async verifyResetCode(data: VerifyResetCodeDto) {
    const { email, code } = data;

    const user = await this.userModel.findOne({ email });

    if (!user || !user.resetPasswordCode || !user.resetPasswordExpiresAt) {
      throw new BadRequestException(messages.auth.forgotPassword.invalidCode);
    }

    if (user.resetPasswordExpiresAt < new Date()) {
      throw new BadRequestException(messages.auth.forgotPassword.invalidCode);
    }

    const isMatch = await bcrypt.compare(code, user.resetPasswordCode);
    if (!isMatch) {
      throw new BadRequestException(messages.auth.forgotPassword.invalidCode);
    }

    return response(null, messages.auth.forgotPassword.codeVerified);
  }

  async resetPassword(data: ResetPasswordDto) {
    const { email, code, newPassword } = data;

    const user = await this.userModel.findOne({ email });

    if (!user || !user.resetPasswordCode || !user.resetPasswordExpiresAt) {
      throw new BadRequestException(messages.auth.forgotPassword.invalidCode);
    }

    if (user.resetPasswordExpiresAt < new Date()) {
      throw new BadRequestException(messages.auth.forgotPassword.invalidCode);
    }

    const isMatch = await bcrypt.compare(code, user.resetPasswordCode);
    if (!isMatch) {
      throw new BadRequestException(messages.auth.forgotPassword.invalidCode);
    }
    console.log('New Password:', newPassword);
    const hashed = await bcrypt.hash(newPassword, 12);

    await this.userModel.findByIdAndUpdate(user._id, {
      password: hashed,
      resetPasswordCode: null,
      resetPasswordExpiresAt: null,
    });

    return response(null, messages.auth.forgotPassword.resetSuccess);
  }
}
