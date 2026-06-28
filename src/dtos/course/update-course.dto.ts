import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

import { CourseLevel } from 'src/enums/course.enum';
import { dtoMessages } from '../dtoMessages';

export class UpdateCourseDto {
  @IsOptional()
  @IsString({ message: dtoMessages.course.title.string })
  @MaxLength(150, { message: dtoMessages.course.title.maxLength })
  title?: string;

  @IsOptional()
  @IsString({ message: dtoMessages.course.slug.string })
  slug?: string;

  @IsOptional()
  @IsString({ message: dtoMessages.course.description.string })
  @MaxLength(5000, {
    message: dtoMessages.course.description.maxLength,
  })
  description?: string;

  @IsOptional()
  @IsEnum(CourseLevel, {
    message: dtoMessages.course.level.enum,
  })
  level?: CourseLevel;

  @IsOptional()
  @IsString({ message: dtoMessages.course.category.string })
  category?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber(
    {},
    {
      message: dtoMessages.course.price.number,
    },
  )
  @Min(0, {
    message: dtoMessages.course.price.min,
  })
  price?: number;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  isFree?: boolean;

  @IsOptional()
  @IsMongoId({
    message: dtoMessages.course.instructorId.mongoId,
  })
  instructorId?: string;

  thumbnail!: string;
}
