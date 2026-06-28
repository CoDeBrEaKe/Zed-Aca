import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateAnnouncementDTO } from 'src/dtos/announcement/create-announcement.dto';
import { AnnouncementType } from 'src/enums/announcement.enum';
import { uploadToCloudinary } from 'src/libs/cloudinary';
import { messages } from 'src/libs/helpers/messages';
import { response } from 'src/libs/helpers/response';
import {
  Announcement,
  AnnouncementDocument,
} from 'src/schemas/announcement.schema';

@Injectable()
export class AnnouncementService {
  constructor(
    @InjectModel(Announcement.name)
    private readonly announcementModel: Model<AnnouncementDocument>,
  ) {}

  async createAnnouncement(data: CreateAnnouncementDTO, file?: Express.Multer.File) {
    const { title, description, type, isPinned, isActive } = data;

    let image: string | null = null;

    if (file) {
      const uploadedFile = await uploadToCloudinary(
        file,
        'announcements',
        'image',
      );

      image = uploadedFile.secure_url;
    }

    const announcement = await this.announcementModel.create({
      title,
      description,
      type: type ?? AnnouncementType.GENERAL,
      isPinned: isPinned ?? false,
      isActive: isActive ?? true,
      image,
    });

    return response(announcement, messages.announcement.create.success);
  }

  async getAnnouncements() {
    const announcements = await this.announcementModel.find().lean().exec();
    return response(announcements, null);
  }

  async getAnnouncementById(announcementId: Types.ObjectId) {
    const announcement = await this.announcementModel
      .findById(announcementId)
      .lean()
      .exec();

    if (!announcement) {
      throw new NotFoundException(messages.announcement.notFound);
    }

    return response(announcement, null);
  }

  async deleteAnnouncementById(announcementId: Types.ObjectId) {
    const announcement = await this.announcementModel
      .findById(announcementId)
      .lean()
      .exec();

    if (!announcement) {
      throw new NotFoundException(messages.announcement.notFound);
    }

    await this.announcementModel.deleteOne({ _id: announcement._id });

    return response(null, messages.announcement.delete.success);
  }
}
