// اختبارات مخططات التحقق (Zod) في src/lib/validators.ts
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  bookingSchema,
  bookingStatusSchema,
  destinationPatchSchema,
  providerRequestSchema,
  providerRequestStatusSchema,
  servicePatchSchema,
  serviceSchema,
} from "@/lib/validators";

// حجز صحيح نستعمله كأساس ونغيّر منه حقلاً واحداً في كل اختبار
const validBooking = {
  serviceId: "svc_1",
  touristName: "محمد الأمين",
  touristPhone: "+249900000201",
  visitDate: "2026-12-15",
  guestsCount: 3,
};

// لا يوجد providerName: الخادم يحدده من حساب المستخدم
const validService = {
  destinationId: "dest_1",
  serviceType: "مرشد محلي",
  description: "جولة مع مرشد من أهل المنطقة",
  price: 15000,
  phone: "+249900000101",
};

// طلب انضمام صحيح كأساس
const validProviderRequest = {
  fullName: "عثمان إدريس",
  phone: "+249900000101",
  destinationId: "dest_1",
  serviceType: "مرشد محلي",
};

// نرجع أول رسالة خطأ (نفس ما يعرضه الـ API للمستخدم)
function firstError(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.error?.issues[0].message;
}

describe("bookingSchema", () => {
  test("حجز صحيح يمر", () => {
    assert.equal(bookingSchema.safeParse(validBooking).success, true);
  });

  test("عدد الأفراد يأتي نصاً من الفورم ويتحول إلى رقم", () => {
    const result = bookingSchema.safeParse({ ...validBooking, guestsCount: "4" });
    assert.equal(result.success, true);
    if (result.success) assert.equal(result.data.guestsCount, 4);
  });

  test("الاسم القصير مرفوض برسالة عربية", () => {
    const result = bookingSchema.safeParse({ ...validBooking, touristName: "م" });
    assert.equal(firstError(result), "الاسم مطلوب");
  });

  test("رقم الهاتف القصير مرفوض", () => {
    const result = bookingSchema.safeParse({ ...validBooking, touristPhone: "123" });
    assert.equal(firstError(result), "رقم الهاتف غير صحيح");
  });

  test("تاريخ الزيارة الفارغ مرفوض", () => {
    const result = bookingSchema.safeParse({ ...validBooking, visitDate: "" });
    assert.equal(firstError(result), "اختر تاريخ الزيارة");
  });

  test("عدد الأفراد صفر مرفوض", () => {
    const result = bookingSchema.safeParse({ ...validBooking, guestsCount: 0 });
    assert.equal(firstError(result), "عدد الأفراد 1 على الأقل");
  });

  test("عدد الأفراد الذي ليس رقماً مرفوض", () => {
    assert.equal(bookingSchema.safeParse({ ...validBooking, guestsCount: "abc" }).success, false);
  });

  test("الملاحظات اختيارية", () => {
    assert.equal(bookingSchema.safeParse({ ...validBooking, notes: "معنا طفلان" }).success, true);
  });
});

describe("serviceSchema", () => {
  test("خدمة صحيحة تمر، والسعر النصي يتحول إلى رقم", () => {
    const result = serviceSchema.safeParse({ ...validService, price: "15000" });
    assert.equal(result.success, true);
    if (result.success) assert.equal(result.data.price, 15000);
  });

  test("الحقل providerName الزائد يُتجاهَل ولا يظهر في النتيجة", () => {
    const result = serviceSchema.safeParse({ ...validService, providerName: "اسم مزوّر" });
    assert.equal(result.success, true);
    if (result.success) assert.equal("providerName" in result.data, false);
  });

  test("نوع خدمة غير موجود في القائمة مرفوض", () => {
    assert.equal(serviceSchema.safeParse({ ...validService, serviceType: "طيران" }).success, false);
  });

  test("المنطقة الفارغة مرفوضة", () => {
    const result = serviceSchema.safeParse({ ...validService, destinationId: "" });
    assert.equal(firstError(result), "اختر المنطقة");
  });

  test("السعر صفر مرفوض", () => {
    const result = serviceSchema.safeParse({ ...validService, price: 0 });
    assert.equal(firstError(result), "أدخل سعراً صحيحاً");
  });

  test("الوصف القصير مرفوض", () => {
    assert.equal(serviceSchema.safeParse({ ...validService, description: "قصير" }).success, false);
  });
});

describe("servicePatchSchema", () => {
  test("يقبل isAvailable وحده", () => {
    assert.equal(servicePatchSchema.safeParse({ isAvailable: true }).success, true);
    assert.equal(servicePatchSchema.safeParse({ isAvailable: false }).success, true);
  });

  test("يقبل isVerified وحده", () => {
    assert.equal(servicePatchSchema.safeParse({ isVerified: false }).success, true);
  });

  test("يقبل الحقلين معاً", () => {
    assert.equal(
      servicePatchSchema.safeParse({ isAvailable: true, isVerified: true }).success,
      true
    );
  });

  test("يرفض الجسم الفارغ برسالة عربية", () => {
    const result = servicePatchSchema.safeParse({});
    assert.equal(result.success, false);
    assert.equal(firstError(result), "لا توجد بيانات للتعديل");
  });

  test("يرفض النص بدل القيمة المنطقية", () => {
    assert.equal(servicePatchSchema.safeParse({ isAvailable: "yes" }).success, false);
  });
});

describe("bookingStatusSchema", () => {
  test("يقبل accepted و rejected فقط", () => {
    assert.equal(bookingStatusSchema.safeParse({ status: "accepted" }).success, true);
    assert.equal(bookingStatusSchema.safeParse({ status: "rejected" }).success, true);
  });

  test("لا يمكن إرجاع الحجز إلى pending ولا كتابة حالة غريبة", () => {
    assert.equal(bookingStatusSchema.safeParse({ status: "pending" }).success, false);
    assert.equal(bookingStatusSchema.safeParse({ status: "done" }).success, false);
  });
});

describe("providerRequestSchema", () => {
  test("طلب صحيح يمر", () => {
    assert.equal(providerRequestSchema.safeParse(validProviderRequest).success, true);
  });

  test("الاسم القصير مرفوض", () => {
    const result = providerRequestSchema.safeParse({ ...validProviderRequest, fullName: "ع" });
    assert.equal(firstError(result), "الاسم الكامل مطلوب");
  });

  test("الهاتف القصير مرفوض", () => {
    const result = providerRequestSchema.safeParse({ ...validProviderRequest, phone: "123" });
    assert.equal(firstError(result), "رقم الهاتف غير صحيح");
  });

  test("المنطقة الفارغة مرفوضة", () => {
    const result = providerRequestSchema.safeParse({ ...validProviderRequest, destinationId: "" });
    assert.equal(firstError(result), "اختر المنطقة");
  });

  test("نوع خدمة غير موجود مرفوض", () => {
    const result = providerRequestSchema.safeParse({ ...validProviderRequest, serviceType: "طيران" });
    assert.equal(result.success, false);
  });

  test("الملاحظة اختيارية", () => {
    assert.equal(providerRequestSchema.safeParse(validProviderRequest).success, true);
    assert.equal(
      providerRequestSchema.safeParse({ ...validProviderRequest, note: "أعمل في المنطقة منذ سنوات" })
        .success,
      true
    );
  });
});

describe("providerRequestStatusSchema", () => {
  test("يقبل approved و rejected فقط", () => {
    assert.equal(providerRequestStatusSchema.safeParse({ status: "approved" }).success, true);
    assert.equal(providerRequestStatusSchema.safeParse({ status: "rejected" }).success, true);
  });

  test("يرفض pending", () => {
    assert.equal(providerRequestStatusSchema.safeParse({ status: "pending" }).success, false);
  });
});

describe("destinationPatchSchema", () => {
  test("يقبل حقلاً واحداً", () => {
    assert.equal(destinationPatchSchema.safeParse({ roadStatus: "سالك" }).success, true);
  });

  test("يرفض الجسم الفارغ برسالة عربية", () => {
    const result = destinationPatchSchema.safeParse({});
    assert.equal(result.success, false);
    assert.equal(firstError(result), "لا توجد بيانات للتعديل");
  });

  test("يرفض حالة طريق غير مسموحة", () => {
    const result = destinationPatchSchema.safeParse({ roadStatus: "شيء آخر" });
    assert.equal(firstError(result), "حالة الطريق غير صحيحة");
  });

  test("يرفض نصاً فارغاً في مواعيد العمل", () => {
    const result = destinationPatchSchema.safeParse({ openingHours: "" });
    assert.equal(firstError(result), "مواعيد العمل مطلوبة");
  });
});