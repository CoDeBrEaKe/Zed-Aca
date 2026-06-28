import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { AnnouncementType } from 'src/enums/announcement.enum';

export type AnnouncementDocument = Announcement & Document;

@Schema({ timestamps: true })
export class Announcement {
  @Prop({
    required: true,
    trim: true,
    maxlength: 150,
  })
  title!: string;

  @Prop({
    required: true,
    trim: true,
    maxlength: 5000,
  })
  description!: string;

  @Prop({
    type: String,
    default: null,
  })
  image?: string | null;

  @Prop({
    type: String,
    required: true,
    enum: Object.values(AnnouncementType),
    default: AnnouncementType.GENERAL,
  })
  type!: AnnouncementType;

  @Prop({
    default: false,
  })
  isPinned!: boolean;

  @Prop({
    default: true,
  })
  isActive!: boolean;
}

export const AnnouncementSchema = SchemaFactory.createForClass(Announcement);

