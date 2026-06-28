import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { AuthGuard } from 'src/guards/auth.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { FollowService } from 'src/services/follow.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/follows')
@UseGuards(AuthGuard, VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class FollowController {
  constructor(private readonly followService: FollowService) {}

  @Post(':following')
  followUser(
    @Req() req: RequestWithUser,
    @Param('following') following: Types.ObjectId,
  ) {
    return this.followService.followUser(req.user._id, following);
  }

  @Delete(':following')
  unFollowUser(
    @Req() req: RequestWithUser,
    @Param('following') following: Types.ObjectId,
  ) {
    return this.followService.unFollowUser(req.user._id, following);
  }

  @Get('check/:following')
  isFollowing(
    @Req() req: RequestWithUser,
    @Param('following') following: Types.ObjectId,
  ) {
    return this.followService.isFollowing(req.user._id, following);
  }

  @Get('followers/:userId')
  getFollowers(@Param('userId') userId: Types.ObjectId) {
    return this.followService.getFollowers(userId);
  }

  @Get('following/:userId')
  getFollowing(@Param('userId') userId: Types.ObjectId) {
    return this.followService.getFollowing(userId);
  }

  @Get('followers-count/:userId')
  getFollowersCount(@Param('userId') userId: Types.ObjectId) {
    return this.followService.getFollowersCount(userId);
  }

  @Get('following-count/:userId')
  getFollowingCount(@Param('userId') userId: Types.ObjectId) {
    return this.followService.getFollowingCount(userId);
  }
}
