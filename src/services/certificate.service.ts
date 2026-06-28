import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Certificate,
  CertificateDocument,
} from 'src/schemas/certificate.schema';
import { Course, CourseDocument } from 'src/schemas/course.schema';
import { User, UserDocument } from 'src/schemas/user.schema';
import { response } from 'src/libs/helpers/response';
import { messages } from 'src/libs/helpers/messages';
import { AuthUser } from 'src/types/auth.user';
import { uploadToCloudinary } from 'src/libs/cloudinary';
import { NotificationService } from './notification.service';
import { NotificationType } from 'src/enums/notification.enum';
import { CreateCertificateDTO } from 'src/dtos/certificate/create-certificate.dto';
import { UserStats, UserStatsDocument } from 'src/schemas/user-stats.schema';
import { randomUUID } from 'crypto';
import { FRONTEND_URL } from 'src/url';

@Injectable()
export class CertificateService {
  constructor(
    @InjectModel(Certificate.name)
    private readonly certificateModel: Model<CertificateDocument>,

    @InjectModel(Course.name)
    private readonly courseModel: Model<CourseDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(UserStats.name)
    private readonly userStatsModel: Model<UserStatsDocument>,

    private readonly notificationService: NotificationService,
  ) {}

  async createCertificate(
    admin: AuthUser,
    userId: Types.ObjectId,
    courseId: Types.ObjectId,
    data: CreateCertificateDTO,
    file: Express.Multer.File,
  ) {
    const user = await this.userModel.findById(userId);

    if (!user) {
      throw new NotFoundException(messages.user.notFound);
    }

    const course = await this.courseModel.findById(courseId);

    if (!course) {
      throw new NotFoundException(messages.course.notFound);
    }

    const exists = await this.certificateModel.findOne({
      userId,
      courseId,
    });

    if (exists) {
      throw new BadRequestException(messages.certificate.alreadyExists);
    }

    if (!file) {
      throw new BadRequestException(messages.certificate.imageRequired);
    }

    const { grade, verificationId } = data;
    console.log('GRADE =', grade);

    if (!verificationId) {
      throw new BadRequestException('معرف التحقق مطلوب');
    }

    const verificationExists = await this.certificateModel.findOne({
      verificationId,
    });

    if (verificationExists) {
      throw new BadRequestException('معرف التحقق مستخدم مسبقاً');
    }

    const upload = await uploadToCloudinary(
      file,
      'zen-academy/certificates',
      'raw',
    );

    const qrCode = `${FRONTEND_URL}/certificates/verify/${verificationId}`;

    const certificate = await this.certificateModel.create({
      userId,
      courseId,
      grade,
      type: 'شهادة معتمدة',
      certificateImage: upload.secure_url,
      verificationId,
      qrCode,
      issuedAt: new Date(),
    });

    await this.userStatsModel.updateOne(
      { userId },
      {
        $inc: {
          certificatesCount: 1,
        },
      },
    );

    await this.notificationService.createNotification({
      receiverId: userId,
      senderId: admin._id,
      type: NotificationType.CERTIFICATE_ISSUED,
      targetId: certificate._id,
      isRead: false,
    });

    return response(certificate, messages.certificate.create.success);
  }

  async getCertificates() {
    const certificates = await this.certificateModel
      .find()
      .populate('userId')
      .populate('courseId')
      .lean()
      .exec();

    return response(certificates, null);
  }

  async getMyCertificates(userId: Types.ObjectId) {
    const certificates = await this.certificateModel
      .find({ userId })
      .populate('courseId', 'title thumbnail')
      .lean()
      .exec();

    return response(certificates, null);
  }

  async getCertificatesByUserId(userId: Types.ObjectId) {
    const certificates = await this.certificateModel
      .find({ userId })
      .populate('courseId', 'title thumbnail')
      .lean()
      .exec();

    return response(certificates, null);
  }

  async deleteCertificate(certificateId: Types.ObjectId) {
    const certificate = await this.certificateModel.findById(certificateId);

    if (!certificate) {
      throw new NotFoundException(messages.certificate.notFound);
    }

    await this.certificateModel.deleteOne({
      _id: certificateId,
    });

    return response(null, messages.certificate.delete.success);
  }

  generateCertificateId() {
    const verificationId = `ZEN-${randomUUID().split('-')[0].toUpperCase()}`;

    const qrCode = `${FRONTEND_URL}/certificates/verify/${verificationId}`;

    return response(
      {
        verificationId,
        qrCode,
      },
      null,
    );
  }

  async verifyCertificate(verificationId: string) {
    const certificate = await this.certificateModel
      .findOne({ verificationId })
      .populate('userId', 'fullname email avatar')
      .populate('courseId', 'title slug thumbnail')
      .lean()
      .exec();

    if (!certificate) {
      throw new NotFoundException('الشهادة غير موجودة');
    }

    return response(certificate, null);
  }
}
