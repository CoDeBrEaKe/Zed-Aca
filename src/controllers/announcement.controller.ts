import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Types } from 'mongoose';
import { Roles } from 'src/decorators/roles.decorator';
import { CreateAnnouncementDTO } from 'src/dtos/announcement/create-announcement.dto';
import { UserRole } from 'src/enums/user.enum';
import { AuthGuard } from 'src/guards/auth.guard';
import { RolesGuard } from 'src/guards/roles.guard';
import { VerifiedGuard } from 'src/guards/verified.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { AnnouncementService } from 'src/services/announcement.service';

@Controller('/api/announcements')
@UseGuards(AuthGuard, RolesGuard, VerifiedGuard)
@UseInterceptors(ResponseInterceptor)
export class AnnouncementController {
  constructor(private readonly announcementService: AnnouncementService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('image'))
  createAnnouncement(
    @Body() data: CreateAnnouncementDTO,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.announcementService.createAnnouncement(data, file);
  }

  @Get()
  getAnnouncements() {
    return this.announcementService.getAnnouncements();
  }

  @Get(':announcementId')
  getAnnouncementById(@Param('announcementId') announcementId: Types.ObjectId) {
    return this.announcementService.getAnnouncementById(announcementId);
  }

  @Delete(':announcementId')
  @Roles(UserRole.ADMIN)
  deleteAnnouncementById(
    @Param('announcementId') announcementId: Types.ObjectId,
  ) {
    return this.announcementService.deleteAnnouncementById(announcementId);
  }
}
