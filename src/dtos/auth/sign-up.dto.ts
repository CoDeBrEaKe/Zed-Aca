import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { dtoMessages } from '../dtoMessages';

export class SignUpDTO {
  @IsString({ message: dtoMessages.auth.fullname.string })
  @IsNotEmpty({ message: dtoMessages.auth.fullname.required })
  @MinLength(3, { message: dtoMessages.auth.fullname.min })
  @MaxLength(50, { message: dtoMessages.auth.fullname.max })
  fullname!: string;

  @IsEmail({}, { message: dtoMessages.auth.email.invalid })
  @IsNotEmpty({ message: dtoMessages.auth.email.required })
  email!: string;

  @IsString({ message: dtoMessages.auth.password.string })
  @IsNotEmpty({ message: dtoMessages.auth.password.required })
  @MinLength(8, { message: dtoMessages.auth.password.min })
  @MaxLength(40, { message: dtoMessages.auth.password.max })
  password!: string;
}
