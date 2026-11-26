"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/nextjs";
import { getJSON, sendJSON } from "@/lib/api";
import { SERVICE_TYPES, providerRequestSchema } from "@/lib/validators";
import { useRole } from "@/lib/useRole";
import type { Destination, ProviderRequest } from "@/lib/types";
import { errorBox, fieldClass, labelClass, primaryBtn, secondaryBtn } from "@/lib/ui";
import { qk } from "@/lib/queryKeys";

type Field = "fullName" | "phone" | "destinationId" | "serviceType" | "note";

// صفحة "انضم كابن منطقة": السائح يقدّم طلباً، والـ admin يراجعه
export default function BecomeProvider() {
  const queryClient = useQueryClient();
  const { isLoaded, isSignedIn, role } = useRole();
  const { user } = useUser();

  // طلبي الحالي (null إن لم أقدّم طلباً)
  const requestQuery = useQuery({
    queryKey: qk.providerRequest,
    queryFn: () => getJSON<ProviderRequest | null>("/api/provider-requests?scope=mine"),
    enabled: isLoaded && isSignedIn,
  });
  const destinationsQuery = useQuery({
    queryKey: qk.destinations,
    queryFn: () => getJSON<Destination[]>("/api/destinations"),
  });

  const request = requestQuery.data ?? null;
  const destinations = destinationsQuery.data ?? [];

  // قيم النموذج: ما كتبه المستخدم، وإلا بيانات طلبه السابق، وإلا اسمه من حسابه
  const [edits, setEdits] = useState<Partial<Record<Field, string>>>({});
  const [error, setError] = useState("");

  const values: Record<Field, string> = {
    fullName: edits.fullName ?? request?.fullName ?? user?.fullName ?? "",
    phone: edits.phone ?? request?.phone ?? "",
    destinationId: edits.destinationId ?? request?.destinationId ?? "",
    serviceType: edits.serviceType ?? request?.serviceType ?? SERVICE_TYPES[0],
    note: edits.note ?? request?.note ?? "",
  };

  const mutation = useMutation({
    mutationFn: (data: unknown) => sendJSON("/api/provider-requests", "POST", data),
    onSuccess: () => {
      setEdits({});
      queryClient.invalidateQueries({ queryKey: qk.providerRequest });
    },
    onError: (e: Error) => setError(e.message),
  });

  function update(field: Field, value: string) {
    setEdits((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    // نتحقق قبل الإرسال ونعرض أول رسالة خطأ
    const parsed = providerRequestSchema.safeParse({ ...values, note: values.note || undefined });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    mutation.mutate(parsed.data);
  }

  const title = (
    <header>
      <h1 className="font-display text-3xl font-bold text-nile sm:text-4xl">انضم كابن منطقة</h1>
      <p className="mt-2 max-w-prose text-ink">
        قدّم خدماتك للسياح: إرشاد أو ضيافة أو أكل شعبي أو مواصلات. تراجع إدارة المنصة طلبك قبل التفعيل.
      </p>
    </header>
  );

  if (!isLoaded || requestQuery.isLoading) {
    return <main className="mx-auto max-w-4xl px-4 py-8 text-muted">جاري التحميل...</main>;
  }

  if (requestQuery.isError) {
    return (
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-12">
        {title}
        <div role="alert" className={`${errorBox} flex flex-wrap items-center justify-between gap-3`}>
          <p>تعذّر تحميل حالة طلبك. {requestQuery.error.message}</p>
          <button type="button" onClick={() => requestQuery.refetch()} className={secondaryBtn}>
            إعادة المحاولة
          </button>
        </div>
      </main>
    );
  }

  // طلب معتمد: الدور تغيّر في Clerk لكن الـ token القديم يحتاج تجديداً
  if (request?.status === "approved") {
    return (
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-12">
        {title}
        <div role="status" className="space-y-3 rounded-md bg-[#DDEFE3] px-4 py-4 text-[#165A30]">
          <p className="font-semibold">تمت الموافقة على طلبك.</p>
          <p>سجّل الخروج ثم ادخل من جديد لتفعيل لوحتك، ثم افتحها من الرابط التالي.</p>
          <Link href="/dashboard" className={primaryBtn}>
            الذهاب إلى لوحتي
          </Link>
        </div>
      </main>
    );
  }

  // طلب قيد المراجعة
  if (request?.status === "pending") {
    return (
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-12">
        {title}
        <div role="status" className="rounded-md border border-line bg-white px-4 py-4 text-ink">
          <p className="font-semibold">طلبك قيد المراجعة.</p>
          <p className="mt-1 text-sm text-muted">
            طلبك في {request.destination?.name} بخدمة «{request.serviceType}». سنفعّل دورك عند الموافقة.
          </p>
        </div>
      </main>
    );
  }

  // من ليس سائحاً (admin مثلاً) لا يحتاج للانضمام
  if (role !== "tourist") {
    return (
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-12">
        {title}
        <p className="text-ink">حسابك لا يحتاج لتقديم طلب انضمام.</p>
      </main>
    );
  }

  // لا طلب، أو طلب مرفوض (يمكن إعادة التقديم)
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-12">
      {title}

      {request?.status === "rejected" && (
        <div role="alert" className={errorBox}>
          لم يُقبل طلبك السابق. يمكنك تعديل بياناتك وإعادة التقديم.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="max-w-xl space-y-4 rounded-md border border-line bg-white p-4 sm:p-5"
      >
        <div>
          <label htmlFor="r-name" className={labelClass}>
            الاسم الكامل
          </label>
          <input
            id="r-name"
            value={values.fullName}
            onChange={(e) => update("fullName", e.target.value)}
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="r-phone" className={labelClass}>
            رقم واتساب
          </label>
          <input
            id="r-phone"
            type="tel"
            dir="ltr"
            value={values.phone}
            onChange={(e) => update("phone", e.target.value)}
            className={`${fieldClass} text-right`}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="r-dest" className={labelClass}>
              المنطقة
            </label>
            <select
              id="r-dest"
              value={values.destinationId}
              onChange={(e) => update("destinationId", e.target.value)}
              className={fieldClass}
            >
              <option value="">اختر المنطقة</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="r-type" className={labelClass}>
              نوع الخدمة
            </label>
            <select
              id="r-type"
              value={values.serviceType}
              onChange={(e) => update("serviceType", e.target.value)}
              className={fieldClass}
            >
              {SERVICE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="r-note" className={labelClass}>
            ملاحظة (اختياري)
          </label>
          <textarea
            id="r-note"
            rows={3}
            value={values.note}
            onChange={(e) => update("note", e.target.value)}
            className={fieldClass}
          />
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-[#8F1D1D]">
            {error}
          </p>
        )}

        <button type="submit" disabled={mutation.isPending} className={primaryBtn}>
          {mutation.isPending ? "جاري الإرسال..." : "أرسل الطلب"}
        </button>
      </form>
    </main>
  );
}