import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  IsNotEmpty,
} from 'class-validator';
import { dtoMessages } from '../dtoMessages';
import { Transform, Type } from 'class-transformer';

export class CreateOrUpdateLessonDTO {
  @IsString({ message: dtoMessages.lesson.title.string })
  @IsNotEmpty({ message: dtoMessages.lesson.title.required })
  title!: string;

  @IsString({ message: dtoMessages.lesson.description.string })
  @IsNotEmpty({ message: dtoMessages.lesson.description.required })
  description!: string;

  @Type(() => Number)
  @IsNumber({}, { message: dtoMessages.lesson.duration.number })
  @Min(1, { message: dtoMessages.lesson.duration.min })
  duration!: number;

  @Type(() => Number)
  @IsNumber({}, { message: dtoMessages.lesson.order.number })
  order!: number;

  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return [];

    if (Array.isArray(value)) return value;

    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  })
  resources?: string[];

  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean({ message: dtoMessages.lesson.isPreview.boolean })
  isPreview?: boolean;
}
