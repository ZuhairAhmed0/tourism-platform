"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { SignInButton, useUser } from "@clerk/nextjs";
import { sendJSON } from "@/lib/api";
import { bookingSchema } from "@/lib/validators";
import { useRole } from "@/lib/useRole";
import type { LocalService } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { fieldClass, labelClass, primaryBtn, secondaryBtn } from "@/lib/ui";
import { qk } from "@/lib/queryKeys";

type Props = {
  service: LocalService | null;
  onClose: () => void;
};

const emptyForm = {
  touristPhone: "",
  visitDate: "",
  guestsCount: "1",
  notes: "",
};

// نافذة طلب الحجز (بدون مكتبات). الحجز يتطلب تسجيل الدخول
export default function BookingDialog({ service, onClose }: Props) {
  const queryClient = useQueryClient();
  const { isLoaded, isSignedIn } = useRole();
  const { user } = useUser();

  const [form, setForm] = useState(emptyForm);
  // null = لم يعدّل المستخدم الاسم بعد، فنعبّئه تلقائياً من حسابه
  const [nameInput, setNameInput] = useState<string | null>(null);
  const [error, setError] = useState("");

  const touristName = nameInput ?? user?.fullName ?? "";

  const mutation = useMutation({
    mutationFn: (data: unknown) => sendJSON("/api/bookings", "POST", data),
    onSuccess: () => {
      // نحدّث كل قوائم الحجوزات (حجوزاتي، الواردة، الإدارة)
      queryClient.invalidateQueries({ queryKey: qk.bookings.all });
    },
    onError: (e: Error) => setError(e.message),
  });

  // لا نعرض شيئاً إلا إذا اختار المستخدم خدمة
  if (!service) return null;

  // نعيد ضبط النموذج عند الإغلاق
  function handleClose() {
    setForm(emptyForm);
    setNameInput(null);
    setError("");
    mutation.reset();
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!service) return;
    setError("");

    // نتحقق قبل الإرسال ونعرض أول رسالة خطأ
    const parsed = bookingSchema.safeParse({
      serviceId: service.id,
      touristName,
      ...form,
      notes: form.notes || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    mutation.mutate(parsed.data);
  }

  function update(field: keyof typeof emptyForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

    // تاريخ اليوم بتوقيت المستخدم المحلي (toISOString يعطي تاريخ UTC وقد يتأخر يوماً قبل 02:00 في الخرطوم)
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  return (
    // الضغط على الطبقة السوداء أو زر Esc يغلق النافذة
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={handleClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") handleClose();
      }}
    >
      {/* نمنع الإغلاق عند الضغط داخل الصندوق */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-xl bg-white p-5 sm:rounded-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id="booking-title" className="font-display text-xl font-bold text-nile">
            احجز مع {service.providerName}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق النافذة"
            className="-mt-2 -ms-2 inline-flex h-11 w-11 items-center justify-center rounded-md text-xl text-muted hover:bg-page"
          >
            ✕
          </button>
        </div>

        {/* ملخص الخدمة */}
        <div className="mb-4 flex items-center justify-between rounded-md border border-line px-3 py-2 text-sm">
          <span className="text-muted">{service.serviceType}</span>
          <span className="font-semibold text-nile">{formatPrice(service.price)}</span>
        </div>

        {!isLoaded ? (
          <p className="text-muted">جاري التحميل...</p>
        ) : !isSignedIn ? (
          // غير مسجّل: بدل النموذج نطلب الدخول
          <div className="space-y-4">
            <p className="text-ink">سجّل الدخول لإرسال طلب الحجز.</p>
            <SignInButton mode="modal">
              <button type="button" className={`${primaryBtn} w-full`}>
                تسجيل الدخول
              </button>
            </SignInButton>
          </div>
        ) : mutation.isSuccess ? (
          // رسالة النجاح
          <div className="space-y-4">
            <p role="status" className="rounded-md bg-[#DDEFE3] px-4 py-3 text-[#165A30]">
              تم إرسال طلبك. تابع حالته من صفحة «حجوزاتي»، وسيظهر رقم صاحب الخدمة بعد قبول الطلب.
            </p>
            <button type="button" onClick={handleClose} className={`${primaryBtn} w-full`}>
              إغلاق
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            <div>
              <label htmlFor="b-name" className={labelClass}>
                الاسم
              </label>
              <input
                id="b-name"
                autoFocus
                value={touristName}
                onChange={(e) => setNameInput(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="b-phone" className={labelClass}>
                رقم الهاتف
              </label>
              <input
                id="b-phone"
                type="tel"
                dir="ltr"
                value={form.touristPhone}
                onChange={(e) => update("touristPhone", e.target.value)}
                className={`${fieldClass} text-right`}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="b-date" className={labelClass}>
                  تاريخ الزيارة
                </label>
                <input
                  id="b-date"
                  type="date"
                  min={today}
                  value={form.visitDate}
                  onChange={(e) => update("visitDate", e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="b-guests" className={labelClass}>
                  عدد الأفراد
                </label>
                <input
                  id="b-guests"
                  type="number"
                  min={1}
                  value={form.guestsCount}
                  onChange={(e) => update("guestsCount", e.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="b-notes" className={labelClass}>
                ملاحظات (اختياري)
              </label>
              <textarea
                id="b-notes"
                rows={3}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                className={fieldClass}
              />
            </div>

            {/* أول رسالة خطأ (من التحقق أو من الـ API) */}
            {error && (
              <p role="alert" className="text-sm font-medium text-[#8F1D1D]">
                {error}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={mutation.isPending} className={`${primaryBtn} flex-1`}>
                {mutation.isPending ? "جاري الإرسال..." : "أرسل طلب الحجز"}
              </button>
              <button type="button" onClick={handleClose} className={secondaryBtn}>
                إلغاء
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}