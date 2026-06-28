import {  IsNotEmpty, IsString } from 'class-validator';
import { dtoMessages } from '../dtoMessages';

export class CreateCommentDTO {
  @IsString({ message: dtoMessages.comment.message.string })
  @IsNotEmpty({ message: dtoMessages.comment.message.required })
  message!: string;
}
