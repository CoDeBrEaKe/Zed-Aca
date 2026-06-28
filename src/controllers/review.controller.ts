import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { CreateReviewDTO } from 'src/dtos/review/create-review.dto';
import { AuthGuard } from 'src/guards/auth.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { ReviewService } from 'src/services/review.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/reviews')
@UseGuards(AuthGuard, VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post(':courseId')
  createReview(
    @Req() req: RequestWithUser,
    @Param('courseId') courseId: Types.ObjectId,
    @Body() data: CreateReviewDTO,
  ) {
    return this.reviewService.createReview(req.user._id, courseId, data);
  }

  @Get(':courseId')
  getCourseReviews(
    @Param('courseId') courseId: Types.ObjectId,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.reviewService.getCourseReviews(
      courseId,
      Number(page),
      Number(limit),
    );
  }

  @Delete(':reviewId')
  deleteReview(
    @Req() req: RequestWithUser,
    @Param('reviewId') reviewId: Types.ObjectId,
  ) {
    return this.reviewService.deleteReview(req.user, reviewId);
  }
}
