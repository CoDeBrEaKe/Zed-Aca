import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MaxLength,
  IsBoolean,
} from 'class-validator';

import { CourseLevel } from 'src/enums/course.enum';
import { dtoMessages } from '../dtoMessages';

export class CreateCourseDto {
  @IsString({ message: dtoMessages.course.title.string })
  @IsNotEmpty({ message: dtoMessages.course.title.required })
  @MaxLength(150, { message: dtoMessages.course.title.maxLength })
  title!: string;

  @IsString({ message: dtoMessages.course.slug.string })
  @IsNotEmpty({ message: dtoMessages.course.slug.required })
  slug!: string;

  @IsString({ message: dtoMessages.course.description.string })
  @IsNotEmpty({ message: dtoMessages.course.description.required })
  @MaxLength(5000, {
    message: dtoMessages.course.description.maxLength,
  })
  description!: string;

  @IsEnum(CourseLevel, {
    message: dtoMessages.course.level.enum,
  })
  level!: CourseLevel;

  @IsString({ message: dtoMessages.course.category.string })
  @IsNotEmpty({ message: dtoMessages.course.category.required })
  category!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: dtoMessages.course.price.number })
  @Min(0, { message: dtoMessages.course.price.min })
  price?: number;

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean({ message: dtoMessages.course.isFree.boolean })
  isFree?: boolean;

  @IsOptional()
  @IsMongoId({
    message: dtoMessages.course.instructorId.mongoId,
  })
  instructorId?: string;
}