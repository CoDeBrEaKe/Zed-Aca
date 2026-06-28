import { IsEmail, IsString, Length, MaxLength, MinLength } from 'class-validator';
import { dtoMessages } from '../dtoMessages';

export class ResetPasswordDto {
  @IsEmail({}, { message: dtoMessages.auth.email.invalid })
  email!: string;

  @IsString({ message: dtoMessages.auth.resetCode.string })
  @Length(6, 6, { message: dtoMessages.auth.resetCode.length })
  code!: string;

  @IsString({ message: dtoMessages.auth.newPassword.string })
  @MinLength(8, { message: dtoMessages.auth.newPassword.min })
  @MaxLength(70, { message: dtoMessages.auth.newPassword.max })
  newPassword!: string;
}
