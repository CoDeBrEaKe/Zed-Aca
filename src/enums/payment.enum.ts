export enum PaymentStatus {
  PENDING = 'قيد الانتظار',
  PAID = 'مدفوع',
  FAILED = 'فشل الدفع',
}

export enum PaymentProvider {
  STRIPE = 'stripe',
  PAYPAL = 'paypal',
  MANUAL = 'manual',
}
