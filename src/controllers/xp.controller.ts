import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from 'src/guards/auth.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { XPService } from 'src/services/xp.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/xp')
@UseGuards(AuthGuard)
@UseInterceptors(ResponseInterceptor)
export class XPController {
  constructor(private readonly xpService: XPService) {}

  @Get('/history')
  getHistory(@Req() req: RequestWithUser) {
    return this.xpService.getUserXPHistory(req.user._id);
  }

  @Get('/leaderboard')
  getLeaderboard(@Query('limit') limit = 10) {
    return this.xpService.getLeaderboard(Number(limit) || 10);
  }
}
