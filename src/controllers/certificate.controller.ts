import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from 'src/guards/auth.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { CertificateService } from 'src/services/certificate.service';
import { Types } from 'mongoose';
import type { RequestWithUser } from 'src/types/express';
import { FileInterceptor } from '@nestjs/platform-express/multer/interceptors/file.interceptor';
import { Roles } from 'src/decorators/roles.decorator';
import { UserRole } from 'src/enums/user.enum';
import { CreateCertificateDTO } from 'src/dtos/certificate/create-certificate.dto';
import { RolesGuard } from 'src/guards/roles.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';

@Controller('/api/certificates')
@UseGuards(AuthGuard, RolesGuard, VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) {}

  @Post(':userId/:courseId')
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  createCertificate(
    @Req() req: RequestWithUser,
    @Param('userId') userId: Types.ObjectId,
    @Param('courseId') courseId: Types.ObjectId,
    @Body() data: CreateCertificateDTO,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.certificateService.createCertificate(
      req.user,
      userId,
      courseId,
      data,
      file,
    );
  }

  @Get()
  getCertificates() {
    return this.certificateService.getCertificates();
  }

  @Get('user')
  getMyCertificates(@Req() req: RequestWithUser) {
    return this.certificateService.getMyCertificates(req.user._id);
  }

  @Get('user/:userId')
  getCertificatesByUserId(@Param('userId') userId: Types.ObjectId) {
    return this.certificateService.getCertificatesByUserId(userId);
  }

  @Delete(':certificateId')
  @Roles(UserRole.ADMIN)
  deleteCertificate(@Param('certificateId') certificateId: Types.ObjectId) {
    return this.certificateService.deleteCertificate(certificateId);
  }

  @Post('generate-id')
  @Roles(UserRole.ADMIN)
  generateCertificateId() {
    return this.certificateService.generateCertificateId();
  }

  @Get('verify/:verificationId')
  verifyCertificate(@Param('verificationId') verificationId: string) {
    return this.certificateService.verifyCertificate(verificationId);
  }
}
