import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { AnnouncementType } from 'src/enums/announcement.enum';
import { dtoMessages } from '../dtoMessages';
import { Transform } from 'class-transformer';

export class CreateAnnouncementDTO {
  @IsString({ message: dtoMessages.announcement.title.string })
  @IsNotEmpty({ message: dtoMessages.announcement.title.required })
  title!: string;

  @IsString({ message: dtoMessages.announcement.description.string })
  @IsNotEmpty({ message: dtoMessages.announcement.description.required })
  description!: string;

  @IsOptional()
  @IsEnum(AnnouncementType, {
    message: dtoMessages.announcement.type.invalid,
  })
  type?: AnnouncementType;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean({ message: dtoMessages.announcement.isPinned.boolean })
  isPinned?: boolean;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean({ message: dtoMessages.announcement.isActive.boolean })
  isActive?: boolean;
}
