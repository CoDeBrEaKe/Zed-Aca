import {
  Controller,
  Post,
  Get,
  Param,
  Req,
  Headers,
  RawBodyRequest,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Request } from 'express';
import { Types } from 'mongoose';
import { Roles } from 'src/decorators/roles.decorator';
import { UserRole } from 'src/enums/user.enum';
import { AuthGuard } from 'src/guards/auth.guard';
import { RolesGuard } from 'src/guards/roles.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { PaymentService } from 'src/services/payment.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('api/payments')
@UseGuards(VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('checkout/:courseId')
  @UseGuards(AuthGuard)
  createCheckoutSession(
    @Req() req: RequestWithUser,
    @Param('courseId') courseId: Types.ObjectId,
  ) {
    return this.paymentService.createCheckoutSession(req.user._id, courseId);
  }

  @Post('webhook')
  handleWebhook(
    @Req() req: Request & { rawBody: Buffer },
    @Headers('stripe-signature') signature: string,
  ) {
    console.log('SIGNATURE:', !!signature);
    console.log('RAW BODY:', !!req.rawBody);
    return this.paymentService.handleStripeWebhook(req.rawBody!, signature);
  }

  @Get('my-payments')
  @UseGuards(AuthGuard)
  getMyPayments(@Req() req: RequestWithUser) {
    return this.paymentService.getMyPayments(req.user._id);
  }

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getPayments() {
    return this.paymentService.getPayments();
  }
}
