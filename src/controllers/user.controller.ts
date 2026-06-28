import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  FileFieldsInterceptor,
  FileInterceptor,
} from '@nestjs/platform-express';
import { Types } from 'mongoose';
import { Roles } from 'src/decorators/roles.decorator';
import { UserRole, VerificationStatus } from 'src/enums/user.enum';
import { AuthGuard } from 'src/guards/auth.guard';
import { ResponseInterceptor } from 'src/response.interceptor';
import { UserService } from 'src/services/user.service';
import type { RequestWithUser } from 'src/types/express';

@Controller('/api/users')
@UseGuards(AuthGuard)
@UseInterceptors(ResponseInterceptor)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  getUsers(
    @Req() req: RequestWithUser,
    @Query('page', ParseIntPipe) page = 1,
    @Query('limit', ParseIntPipe) limit = 10,
  ) {
    return this.userService.getUsers(req.user._id, page, limit);
  }

  @Get('requests')
  @Roles(UserRole.ADMIN)
  getVerificationRequests(@Req() req: RequestWithUser) {
    return this.userService.getVerificationRequests(req.user);
  }

  @Get(':id')
  getUserById(@Param('id') id: Types.ObjectId) {
    return this.userService.getUserById(id);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async deleteUserById(
    @Req() req: RequestWithUser,
    @Param('id') id: Types.ObjectId,
  ) {
    return this.userService.deleteUserById(req.user, id);
  }

  @Put('avatar')
  @UseInterceptors(FileInterceptor('avatar'))
  updateAvatar(
    @Req() req: RequestWithUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.userService.updateAvatar(req.user, file);
  }

  @Put(':id/role')
  @Roles(UserRole.ADMIN)
  async updateRole(
    @Req() req: RequestWithUser,
    @Param('id') id: Types.ObjectId,
    @Body('role') role: UserRole,
  ) {
    return this.userService.updateUserRole(req.user, id, role);
  }

  @Post('identity')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'idCardImage', maxCount: 1 },
      { name: 'selfieImage', maxCount: 1 },
    ]),
  )
  uploadIdentity(
    @Req() req: RequestWithUser,
    @UploadedFiles()
    files: { idCardImage?: Express.Multer.File[]; selfieImage?: Express.Multer.File[] },
  ) {
    return this.userService.uploadIdentity(req.user, files);
  }

  @Patch('verify/:userId')
  @Roles(UserRole.ADMIN)
  verifyUser(
    @Req() req: RequestWithUser,
    @Param('userId') userId: Types.ObjectId,
    @Body('status') status: VerificationStatus,
  ) {
    return this.userService.verifyUser(req.user, userId, status);
  }
}
