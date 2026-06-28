import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AnnouncementController } from 'src/controllers/announcement.controller';
import {
  Announcement,
  AnnouncementSchema,
} from 'src/schemas/announcement.schema';
import { User, UserSchema } from 'src/schemas/user.schema';
import { AnnouncementService } from 'src/services/announcement.service';
import { TokenModule } from 'src/token/token.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Announcement.name, schema: AnnouncementSchema },
      { name: User.name, schema: UserSchema },
    ]),
    TokenModule,
  ],
  controllers: [AnnouncementController],
  providers: [AnnouncementService],
})
export class AnnouncementModule {}
