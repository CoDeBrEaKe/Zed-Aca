
import { IsEmail } from "class-validator";
import { dtoMessages } from "../dtoMessages";

export class ForgotPasswordDto {
  @IsEmail({}, {message: dtoMessages.auth.email.invalid})
  email!: string;
}