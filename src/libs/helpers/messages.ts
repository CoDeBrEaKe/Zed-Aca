export const messages = {
  auth: {
    refresh: 'تم تحديث التوكن بنجاح',
    forbidden: 'غير مصرح لك',
    unauthorized: 'يرجى تسجيل الدخول',
    signup: {
      requiredFields: 'الرجاء ملء جميع الحقول المطلوبة',
      invalidEmail: 'الرجاء إدخال بريد إلكتروني صالح',
      shortPassword: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل',
      longPassword: 'كلمة المرور يجب أن لا تتجاوز 70 حرف',
      emailInUse: 'البريد الإلكتروني مستخدم بالفعل',
      success: 'تم إنشاء الحساب بنجاح',
    },
    login: {
      requiredFields: 'الرجاء ملء جميع الحقول المطلوبة',
      notRegistered: 'البريد الإلكتروني غير مسجل',
      wrongPassword: 'كلمة المرور غير صحيحة',
      success: 'تم تسجيل الدخول بنجاح',
    },
    logout: {
      success: 'تم تسجيل الخروج بنجاح',
    },
    currentUser: {
      notFound: 'المستخدم غير موجود',
    },
    forgotPassword: {
      sent: 'إذا كان البريد الإلكتروني مسجلاً لدينا، فسيتم إرسال رمز التحقق.',
      invalidCode: 'رمز التحقق غير صحيح أو منتهي الصلاحية',
      codeVerified: 'تم التحقق من الرمز بنجاح',
      resetSuccess: 'تم إعادة تعيين كلمة المرور بنجاح',
    },
  },

  user: {
    notFound: 'المستخدم غير موجود',
    delete: {
      success: 'تم حذف المستخدم بنجاح',
      forbidden: 'فقط المسؤولين يمكنهم حذف المستخدمين',
    },
    updateProfile: {
      success: 'تم تحديث الملف الشخصي بنجاح',
    },
    updateRole: {
      success: 'تم تحديث دور المستخدم بنجاح',
      forbidden: 'فقط المسؤولين يمكنهم تحديث أدوار المستخدمين',
      invalidRole: 'دور المستخدم غير صالح',
    },
    identity: {
      requiredFiles: 'الرجاء رفع كل من صورة الهوية والصورة الشخصية',
      alreadyVerified: 'تم التحقق من الهوية بالفعل',
      success: 'تم رفع المستندات بنجاح، سيتم مراجعتها قريبًا',
    },
    verification: {
      invalidStatus: 'حالة التحقق غير صالحة',
      success: 'تم تحديث حالة التحقق بنجاح',
    },
    avatar: {
      fileRequired: 'الرجاء رفع صورة للحساب',
    },
    username: {
      alreadyExists: 'اسم مستخدم موجود بالفعل',
    },
  },

  follow: {
    followUser: {
      yourself: 'لا يمكن متابعة نفسك',
      already: 'انت بالفعل تتابع هاد مستخدم',
      success: 'تم المتابعة بنجاح',
    },
    unFollowUser: {
      notFound: 'متابعة غير موجودة',
      success: 'تم الغاء المتابعة',
    },
  },

  course: {
    free: 'الدورة مجانية بالفعل',
    notPurchased: 'يجب اشتراك ب الدورة',
    notFound: 'الدورة غير موجودة',
    create: {
      alreadySlug: 'اسم الدورة التدريبية موجود بالفعل',
      success: 'تم انشاء الدورة بنجاح',
      requiredFields: 'الحقول مطلوبة',
      thumbnailRequired: 'صورة الدروة مطلوبة',
      invalidPrice: 'السعر غير صالح',
    },
    update: {
      success: 'تم تعديل الدورة بنجاح',
    },
    delete: {
      success: 'تم حذف الدورة بنجاح',
    },
  },

  lesson: {
    notFound: 'الدرس غير موجود',
    create: {
      requiredFiels: 'جميع الحقول مطلوبة',
      success: 'تم انشاء الدرس بنجاح',
      fileRequired: 'الملف مطلوب',
    },
    update: {
      success: 'تم تحديث الدرس بنجاح',
    },

    delete: {
      success: 'تم حذف الدرس بنجاح',
    },
  },

  enrollment: {
    enroll: {
      already: 'مسجل بالفعل',
      purchase: 'يجب عليك شراء هذه الدورة التدريبية.',
      success: 'تم التسجيل بنجاح',
    },
    completeLesson: {
      notEnrolled: 'أنت غير مسجل',
      success: 'تم تحديث التقدم',
      alreadyCompleted: 'تم اكمال هاد الدرس مسبقاً',
    },
  },

  certificate: {
    invalidType: 'نوع الشهادة غير صالح',
    invalidGrade: 'الدرجة يجب أن تكون بين 0 و 100',
    alreadyExists: 'الشهادة موجودة بالفعل',
    notFound: 'الشهادة غير موجودة',
    forbidden: 'فقط المسؤولين يمكنهم الوصول إلى الشهادات',
    imageRequired: 'صورة الشهادة مطلوبة',
    create: {
      success: 'تم إنشاء الشهادة بنجاح',
    },
    delete: {
      success: 'تم حذف الشهادة بنجاح',
    },
  },
  post: {
    imagesLimit: 'يمكنك رفع 5 صور كحد أقصى',
    unauthorized: 'فقط صاحب المنشور أو المسؤول يمكنه تحديث المنشور',
    notFound: 'المنشور غير موجود',
    create: {
      contentRequired: 'المحتوى مطلوب لإنشاء منشور',
      imagesRequired: 'الصور مطلوبة لإنشاء منشور',
      success: 'تم إنشاء المنشور بنجاح',
    },
    update: {
      success: 'تم تحديث المنشور بنجاح',
    },
    delete: {
      success: 'تم حذف المنشور بنجاح',
    },
  },
  comment: {
    notFound: 'التعليق غير موجود',
    unauthorized: 'فقط صاحب التعليق أو المسؤول يمكنه تحديثه',
    create: {
      messageRequired: 'الرسالة مطلوبة لإنشاء التعليق',
      success: 'تم إنشاء التعليق بنجاح',
      notAllowedForFreeCourses: 'التعليقات متاحة فقط للدورات المدفوعة',
    },
    update: {
      success: 'تم تحديث التعليق بنجاح',
    },
    delete: {
      success: 'تم حذف التعليق بنجاح',
    },
  },
  teacherReply: {
    teacher: {
      notFound: 'المعلم غير موجود',
    },
    create: {
      notAllowed: 'فقط المعلمين يمكنهم إنشاء ردود',
      success: 'تم إنشاء الرد بنجاح',
    },
    get: {
      notFound: 'الرد غير موجود',
    },
    update: {
      notFound: 'الرد غير موجود',
      notAllowed: 'فقط صاحب الرد يمكنه تحديثه',
      success: 'تم تحديث الرد بنجاح',
    },
    delete: {
      notFound: 'الرد غير موجود',
      notAllowed: 'فقط صاحب الرد يمكنه حذفه',
      success: 'تم حذف الرد بنجاح',
    },
  },

  review: {
    notFound: 'التقييم غير موجود',
    success: 'شكراًً على تقييمك',
    unauthorized: 'فقط صاحب التقييم أو المسؤول يمكنه تحديثه',
    validationRating: 'يجب أن يكون التقييم بين 1 و 5 نجوم',
    delete: {
      success: 'تم حذف تقييم بنجاح',
    },
  },

  announcement: {
    notFound: 'الاعلان غير موجود',
    create: {
      requiredFields: 'العنوان و الوصف مطلوبين',
      invalidType: 'نوع الاعلان غير صالح',
      success: 'تم انشاء اعلان بنجاح',
    },
    delete: {
      success: 'تم حذف الاعلان بنجاح',
    },
  },

  supportConversation: {
    createFailed: 'فشل في انشاء محادثة',
    alreadyClosed: 'المحادثة مقفلة بالفعل',
        notAssigned: 'لا يوجد موظف دعم لتعينه',
    unauthorized: 'غير مصرح لك',
    notFound: 'المحادثة غير موجودة',
    alreadyExists: 'تم انشاء محادثة مسبقاً',
    assign: {
      success: 'تم تعيين الدعم بنجاح',
    },
    close: {
      success: 'تم اغلاق محادثة بنجاح',
    },
    reopen: {
      success: 'تم اعادة فتح المحادثة'
    },
    create: {
      success : "تم انشاء محادثة بنجاح"
    }
  },

  supportMessage: {
    unauthorized: 'غير مصرح لك ب حذف الرسالة',
    notFound: 'الرسالة غير موجودة',
    send: {
      requiredFields: 'يجب ارسال رسالة او ملفات على الاقل',
      success: 'تم ارسال رسالة بنجاح',
    },
    delete: {
      success: 'تم حذف الرسالة بنجاح',
    },
    markAsRead: {
      read: 'تم وضع علامة "مقروء" على الرسائل',
    },
  },

  notification: {
    unauthorized: 'غير مصرح لك',
    notFound: 'الإشعار غير موجود',
    allRead: 'تمّت قراءة جميع الإشعارات بنجاح.',
    deletedSuccess: 'تم حذف الإشعار بنجاح',
  },

  payment: {
    completed: 'تم اكمال الدفع بنجاح',
    balance: 'الرصيد غير كافي',
    requiredFields: 'الحقول مطلوبة',
    create: {
      success: 'تم إنشاء جلسة الدفع',
    },
  },
};
