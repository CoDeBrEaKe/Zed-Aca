import {
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { dtoMessages } from '../dtoMessages';

export class UpdateProfileDto {
  @IsOptional()
  @IsString({ message: dtoMessages.profile.username.string })
  @MinLength(3, { message: dtoMessages.profile.username.min })
  @MaxLength(30, { message: dtoMessages.profile.username.max })
  username?: string;

  @IsOptional()
  @IsString({ message: dtoMessages.profile.bio.string })
  @MaxLength(300, { message: dtoMessages.profile.bio.max })
  bio?: string;

  @IsOptional()
  @IsString({ message: dtoMessages.profile.country.string })
  @MaxLength(100, { message: dtoMessages.profile.country.max })
  country?: string;

  @IsOptional()
  social?: {
    website?: string;
    github?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
}
