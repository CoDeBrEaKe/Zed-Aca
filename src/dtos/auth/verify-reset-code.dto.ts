import { IsEmail, IsString, Length } from 'class-validator';
import { dtoMessages } from '../dtoMessages';

export class VerifyResetCodeDto {
  @IsEmail({}, { message: dtoMessages.auth.email.invalid })
  email!: string;

  @IsString({ message: dtoMessages.auth.resetCode.string })
  @Length(6, 6, { message: dtoMessages.auth.resetCode.length })
  code!: string;
}
