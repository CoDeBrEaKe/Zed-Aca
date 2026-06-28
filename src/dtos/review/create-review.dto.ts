import {
  IsNotEmpty,
  IsNumber,
  IsString,
  Max,
  Min,
  MaxLength,
} from 'class-validator';
import { dtoMessages } from '../dtoMessages';


export class CreateReviewDTO {
  @IsNumber({}, { message: dtoMessages.review.ratingRequired })
  @Min(1, { message: dtoMessages.review.ratingInvalid })
  @Max(5, { message: dtoMessages.review.ratingInvalid })
  rating!: number;

  @IsString({ message: dtoMessages.review.commentString })
  @IsNotEmpty({ message: dtoMessages.review.commentRequired })
  @MaxLength(1000, { message: dtoMessages.review.commentMax })
  comment!: string;
}
