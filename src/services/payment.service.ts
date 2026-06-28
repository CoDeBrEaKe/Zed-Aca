import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import Stripe from 'stripe';
import { PaymentStatus, PaymentProvider } from 'src/enums/payment.enum';
import { Course, CourseDocument } from 'src/schemas/course.schema';
import { Enrollment } from 'src/schemas/enrollment.schema';
import { response } from 'src/libs/helpers/response';
import { messages } from 'src/libs/helpers/messages';
import { Payment, PaymentDocument } from 'src/schemas/payment.schema';

@Injectable()
export class PaymentService {
  private stripe: InstanceType<typeof Stripe>;

  constructor(
    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,

    @InjectModel(Course.name)
    private readonly courseModel: Model<CourseDocument>,

    @InjectModel(Enrollment.name)
    private readonly enrollmentModel: Model<any>,
  ) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2026-05-27.dahlia',
    });
  }

  async createCheckoutSession(
    userId: Types.ObjectId,
    courseId: Types.ObjectId,
  ) {
    const course = await this.courseModel.findById(courseId);

    if (!course) {
      throw new NotFoundException(messages.course.notFound);
    }

    if (course.isFree) {
      throw new BadRequestException(messages.course.free);
    }

    const alreadyEnrolled = await this.enrollmentModel.findOne({
      userId,
      courseId,
    });

    if (alreadyEnrolled) {
      throw new BadRequestException(messages.enrollment.enroll.already);
    }

    // create payment only
    const payment = await this.paymentModel.create({
      userId,
      courseId,
      amount: course.price,
      currency: 'USD',
      status: PaymentStatus.PENDING,
      provider: PaymentProvider.STRIPE,
    });

    // create stripe session
    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: course.title,
              description: course.description,
            },
            unit_amount: course.price * 100,
          },
          quantity: 1,
        },
      ],
      metadata: {
        paymentId: payment._id.toString(),
        userId: userId.toString(),
        courseId: courseId.toString(),
      },
      success_url: `${process.env.FRONTEND_URL}/payment/payment-success`,
      cancel_url: `${process.env.FRONTEND_URL}/payment/payment-cancel`,
    });

    return response(
      {
        checkoutUrl: session.url,
      },
      messages.payment.create.success,
    );
  }

  async handleStripeWebhook(rawBody: Buffer, signature: string) {
    let event: any;

    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!,
      );
    } catch (err) {
      throw new BadRequestException('Invalid webhook signature');
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;

      const paymentId = session.metadata?.paymentId;
      const userId = session.metadata?.userId;
      const courseId = session.metadata?.courseId;

      if (!paymentId || !userId || !courseId) return;

      const payment = await this.paymentModel.findById(paymentId);
      if (!payment) return;

      payment.status = PaymentStatus.PAID;
      payment.transactionId = session.id;
      await payment.save();

      await this.enrollmentModel.create({
        userId,
        courseId,
        progress: 0,
        completedLessons: [],
        completed: false,
        enrolledAt: new Date(),
      });

      return response(payment, messages.payment.completed);
    }
  }

  async getMyPayments(userId: Types.ObjectId) {
    const payments = await this.paymentModel
      .find({ userId })
      .populate('courseId', 'title thumbnail price slug')
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return response(payments, null);
  }

  async getPayments() {
    const payments = await this.paymentModel
      .find()
      .populate('courseId', 'title thumbnail price slug')
      .populate('userId', 'fullname email avatar')
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return response(payments, null);
  }
}
