import { IsNotEmpty, IsNumber, IsString, Max, Min } from 'class-validator';
import { dtoMessages } from '../dtoMessages';
import { Type } from 'class-transformer';

export class CreateCertificateDTO {
  @Type(() => Number)
  @IsNumber({}, { message: dtoMessages.certificate.grade.number })
  @Min(0, { message: dtoMessages.certificate.grade.min })
  @Max(100, { message: dtoMessages.certificate.grade.max })
  grade!: number;

  @IsString()
  @IsNotEmpty({
    message: dtoMessages.certificate.verificationId.required,
  })
  verificationId!: string;
}
