export const dtoMessages = {
  announcement: {
    title: {
      required: 'عنوان الإعلان مطلوب',
      string: 'عنوان الإعلان يجب أن يكون نصاً',
    },
    description: {
      required: 'وصف الإعلان مطلوب',
      string: 'وصف الإعلان يجب أن يكون نصاً',
    },
    type: {
      invalid: 'نوع الإعلان غير صحيح',
    },
    isPinned: {
      boolean: 'قيمة التثبيت يجب أن تكون true أو false',
    },
    isActive: {
      boolean: 'قيمة التفعيل يجب أن تكون true أو false',
    },
  },

  auth: {
    fullname: {
      required: 'الاسم الكامل مطلوب',
      string: 'الاسم الكامل يجب أن يكون نصاً',
      min: 'الاسم الكامل قصير جداً',
      max: 'الاسم الكامل طويل جداً',
    },

    email: {
      required: 'البريد الإلكتروني مطلوب',
      invalid: 'البريد الإلكتروني غير صحيح',
    },

    password: {
      required: 'كلمة المرور مطلوبة',
      string: 'كلمة المرور يجب أن تكون نصاً',
      min: 'كلمة المرور قصيرة جداً',
      max: 'كلمة المرور طويلة جداً',
    },
    resetCode: {
      length: 'رمز التحقق يجب أن يكون 6 أرقام',
      string: 'رمز التحقق يجب أن يكون نصاً',
    },
    newPassword: {
      string: 'كلمة المرور الجديدة يجب أن تكون نصاً',
      min: 'كلمة المرور الجديدة قصيرة جداً (8 أحرف على الأقل)',
      max: 'كلمة المرور الجديدة طويلة جداً',
    },
  },

  certificate: {
    grade: {
      number: 'العلامة يجب أن تكون رقم',
      min: 'العلامة لا يمكن أن تكون أقل من 0',
      max: 'العلامة لا يمكن أن تكون أكثر من 100',
    },
    type: {
      required: 'نوع الشهادة مطلوب',
      invalid: 'نوع الشهادة غير صحيح',
    },
    verificationId: {
      required: 'معرف التحقق مطلوب',
    },
  },

  comment: {
    targetType: {
      invalid: 'نوع التعليق غير صحيح',
    },
    targetId: {
      invalid: 'معرف العنصر غير صحيح',
    },
    message: {
      required: 'الرسالة مطلوبة',
      string: 'الرسالة يجب أن تكون نص',
    },
  },

  lesson: {
    title: {
      required: 'عنوان الدرس مطلوب',
      string: 'عنوان الدرس يجب أن يكون نص',
    },
    description: {
      required: 'وصف الدرس مطلوب',
      string: 'وصف الدرس يجب أن يكون نص',
    },
    duration: {
      number: 'مدة الدرس يجب أن تكون رقم',
      min: 'مدة الدرس يجب أن تكون أكبر من 0',
    },
    order: {
      number: 'ترتيب الدرس يجب أن يكون رقم',
    },
    isPreview: {
      boolean: 'قيمة المعاينة يجب أن تكون true أو false',
    },
  },

  review: {
    ratingRequired: 'التقييم مطلوب',
    ratingInvalid: 'التقييم يجب أن يكون بين 1 و 5',
    commentRequired: 'التعليق مطلوب',
    commentString: 'التعليق يجب أن يكون نص',
    commentMax: 'التعليق طويل جداً',
  },

  profile: {
    username: {
      string: 'اسم المستخدم يجب أن يكون نصاً',
      min: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل',
      max: 'اسم المستخدم يجب ألا يتجاوز 30 حرفاً',
    },
    bio: {
      string: 'النبذة الشخصية يجب أن تكون نصاً',
      max: 'النبذة الشخصية يجب ألا تتجاوز 300 حرف',
    },
    country: {
      string: 'الدولة يجب أن تكون نصاً',
      max: 'اسم الدولة يجب ألا يتجاوز 100 حرف',
    },
  },

  course: {
    title: {
      string: 'عنوان الدورة يجب أن يكون نصاً',
      required: 'عنوان الدورة مطلوب',
      maxLength: 'عنوان الدورة يجب ألا يتجاوز 150 حرفاً',
    },

    slug: {
      string: 'Slug يجب أن يكون نصاً',
      required: 'Slug مطلوب',
    },

    description: {
      string: 'وصف الدورة يجب أن يكون نصاً',
      required: 'وصف الدورة مطلوب',
      maxLength: 'وصف الدورة يجب ألا يتجاوز 5000 حرف',
    },

    level: {
      enum: 'مستوى الدورة غير صالح',
    },

    category: {
      string: 'الفئة يجب أن تكون نصاً',
      required: 'الفئة مطلوبة',
    },

    price: {
      number: 'السعر يجب أن يكون رقماً',
      min: 'السعر يجب أن يكون أكبر أو يساوي 0',
    },

    isFree: {
      boolean: 'قيمة الدورة المجانية غير صالحة',
    },

    instructorId: {
      mongoId: 'معرف المدرب غير صالح',
    },
  },
};
