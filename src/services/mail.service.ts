import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendResetPasswordCode(email: string, code: string): Promise<void> {
    await this.mailerService.sendMail({
      to: email,
      subject: 'إعادة تعيين كلمة المرور - Zen Academy',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
          <h2>إعادة تعيين كلمة المرور</h2>

          <p>لقد تلقينا طلبًا لإعادة تعيين كلمة المرور الخاصة بحسابك.</p>

          <p>استخدم رمز التحقق التالي:</p>

          <div
            style="
              font-size: 32px;
              font-weight: bold;
              letter-spacing: 6px;
              text-align: center;
              margin: 30px 0;
            "
          >
            ${code}
          </div>

          <p>تنتهي صلاحية هذا الرمز خلال <strong>10 دقائق</strong>.</p>

          <p>إذا لم تطلب إعادة تعيين كلمة المرور، يمكنك تجاهل هذه الرسالة.</p>

          <hr />

          <p>Zen Academy</p>
        </div>
      `,
    });
  }
}
