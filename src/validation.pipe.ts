import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { AuthUser } from 'src/types/auth.user';

@Injectable()
export class AuthPipe implements PipeTransform {
  transform(value: AuthUser) {
    if (value.email) {
      value.email = value.email.toLowerCase().trim();
    }

    if (value.fullname) {
      value.fullname = value.fullname.trim().replace(/\s+/g, ' ');
    }

    if (value.password) {
      if (/\s/.test(value.password)) {
        throw new BadRequestException('كلمة المرور لا يجب أن تحتوي على مسافات');
      }
      value.password = value.password.trim();
    }

    return value;
  }
}
