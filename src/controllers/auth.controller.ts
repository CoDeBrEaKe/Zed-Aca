import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService } from 'src/services/auth.service';
import { AuthGuard } from 'src/guards/auth.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { AuthPipe } from 'src/validation.pipe';
import type { RequestWithUser } from 'src/types/express';
import type { Response } from 'express';
import { SignUpDTO } from 'src/dtos/auth/sign-up.dto';
import { LoginDTO } from 'src/dtos/auth/login.dto';
import { ForgotPasswordDto } from 'src/dtos/auth/forgot-password.dto';
import { VerifyResetCodeDto } from 'src/dtos/auth/verify-reset-code.dto';
import { ResetPasswordDto } from 'src/dtos/auth/reset-password.dto';

@Controller('/api/auth')
@UseInterceptors(ResponseInterceptor)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signup')
  signup(
    @Body(AuthPipe) data: SignUpDTO,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.signup(data, res);
  }

  @Post('/login')
  login(
    @Body(AuthPipe) data: LoginDTO,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.login(data, res);
  }

  @Post('/logout')
  logout(@Res({ passthrough: true }) res: Response) {
    return this.authService.logout(res);
  }

  @Get('/me')
  @UseGuards(AuthGuard)
  getCurrentUser(@Req() req: RequestWithUser) {
    return this.authService.getCurrentUser(req.user._id);
  }

  @Post('/forgot-password')
  forgotPassword(@Body(AuthPipe) data: ForgotPasswordDto) {
    return this.authService.forgotPassword(data);
  }

  @Post('/verify-reset-code')
  verifyResetCode(@Body(AuthPipe) data: VerifyResetCodeDto) {
    return this.authService.verifyResetCode(data);
  }

  @Post('/reset-password')
  resetPassword(@Body(AuthPipe) data: ResetPasswordDto) {
    return this.authService.resetPassword(data);
  }
}
