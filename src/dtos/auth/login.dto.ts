import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { dtoMessages } from '../dtoMessages';

export class LoginDTO {
  @IsEmail({}, { message: dtoMessages.auth.email.invalid })
  @IsNotEmpty({ message: dtoMessages.auth.email.required })
  email!: string;

  @IsString({ message: dtoMessages.auth.password.string })
  @IsNotEmpty({ message: dtoMessages.auth.password.required })
  @MinLength(8, { message: dtoMessages.auth.password.min })
  password!: string;
}
