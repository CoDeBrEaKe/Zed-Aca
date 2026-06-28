import {
  Body,
  Controller,
  Get,
  Param,
  Put,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { AuthGuard } from 'src/guards/auth.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { UserProfileService } from 'src/services/user-profile.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/user-profiles')
@UseGuards(AuthGuard)
@UseInterceptors(ResponseInterceptor)
export class UserProfileController {
  constructor(private readonly userProfileService: UserProfileService) {}

  @Get()
  getMyProfile(@Req() req: RequestWithUser) {
    return this.userProfileService.getMyProfile(req.user._id);
  }

  @Get(':userId')
  getProfile(@Param('userId') userId: Types.ObjectId) {
    return this.userProfileService.getProfile(userId);
  }

  @Get('check-username/:username')
  checkUsername(@Param('username') username: string) {
    return this.userProfileService.checkUsername(username);
  }

  @Put()
  updateProfile(@Req() req: RequestWithUser, @Body() data: any) {
    return this.userProfileService.updateProfile(req.user, data);
  }
}
