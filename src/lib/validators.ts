import { z } from "zod";

export const SERVICE_TYPES = [
  "مرشد محلي",
  "ضيافة ريفية",
  "أكل شعبي",
  "مواصلات محلية",
] as const;

export const BOOKING_STATUSES = ["pending", "accepted", "rejected"] as const;

// القيم المسموحة لحالة الطريق (يحدّدها الـ admin)
export const ROAD_STATUSES = [
  "سالك",
  "وعر",
  "مغلق مؤقتاً",
  "يُنصح بالتأكد قبل السفر",
] as const;

// نموذج الحجز (السائح)
export const bookingSchema = z.object({
  serviceId: z.string().min(1, "الخدمة غير محددة"),
  touristName: z.string().min(2, "الاسم مطلوب"),
  touristPhone: z.string().min(8, "رقم الهاتف غير صحيح"),
  visitDate: z.string().min(1, "اختر تاريخ الزيارة"),
  guestsCount: z.coerce
    .number({ error: "أدخل عدد الأفراد" })
    .int("عدد الأفراد يجب أن يكون رقماً صحيحاً")
    .min(1, "عدد الأفراد 1 على الأقل"),
  notes: z.string().optional(),
});

// نموذج إضافة خدمة (ابن المنطقة)
// لا يوجد providerName: الخادم يحدده من حساب المستخدم
export const serviceSchema = z.object({
  destinationId: z.string().min(1, "اختر المنطقة"),
  serviceType: z.enum(SERVICE_TYPES, { error: "اختر نوع الخدمة" }),
  description: z.string().min(5, "اكتب وصفاً أطول قليلاً"),
  price: z.coerce
    .number({ error: "أدخل السعر" })
    .int("السعر يجب أن يكون رقماً صحيحاً")
    .min(1, "أدخل سعراً صحيحاً"),
  phone: z.string().min(8, "رقم الهاتف غير صحيح"),
});

// تعديل الخدمة: التوفر (provider أو admin) والتوثيق (admin فقط، يُفحص في الـ API)
export const servicePatchSchema = z
  .object({
    isAvailable: z.boolean().optional(),
    isVerified: z.boolean().optional(),
  })
  .refine((d) => d.isAvailable !== undefined || d.isVerified !== undefined, {
    error: "لا توجد بيانات للتعديل",
  });

// تغيير حالة الحجز
export const bookingStatusSchema = z.object({
  status: z.enum(["accepted", "rejected"], { error: "حالة غير صحيحة" }),
});

// طلب الانضمام كابن منطقة (السائح)
export const providerRequestSchema = z.object({
  fullName: z.string().min(2, "الاسم الكامل مطلوب"),
  phone: z.string().min(8, "رقم الهاتف غير صحيح"),
  destinationId: z.string().min(1, "اختر المنطقة"),
  serviceType: z.enum(SERVICE_TYPES, { error: "اختر نوع الخدمة" }),
  note: z.string().optional(),
});

// قرار الـ admin على طلب الانضمام
export const providerRequestStatusSchema = z.object({
  status: z.enum(["approved", "rejected"], { error: "حالة غير صحيحة" }),
});

// تعديل بطاقة جاهزية الزيارة (admin)
export const destinationPatchSchema = z
  .object({
    openingHours: z.string().min(1, "مواعيد العمل مطلوبة").optional(),
    entryFee: z.string().min(1, "رسوم الدخول مطلوبة").optional(),
    roadStatus: z.enum(ROAD_STATUSES, { error: "حالة الطريق غير صحيحة" }).optional(),
    nearbyFacilities: z.string().min(1, "المرافق القريبة مطلوبة").optional(),
  })
  .refine(
    (d) =>
      d.openingHours !== undefined ||
      d.entryFee !== undefined ||
      d.roadStatus !== undefined ||
      d.nearbyFacilities !== undefined,
    { error: "لا توجد بيانات للتعديل" }
  );