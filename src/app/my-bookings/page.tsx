"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getJSON } from "@/lib/api";
import { useRole } from "@/lib/useRole";
import type { Booking } from "@/lib/types";
import { BOOKING_STATUS_COLOR, BOOKING_STATUS_LABEL, formatDate, whatsappLink } from "@/lib/utils";
import { errorBox, secondaryBtn } from "@/lib/ui";
import { qk } from "@/lib/queryKeys";

// حجوزاتي: السائح يتابع طلباته وحالتها
export default function MyBookings() {
  const { isLoaded, isSignedIn } = useRole();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: qk.bookings.mine,
    queryFn: () => getJSON<Booking[]>("/api/bookings?scope=mine"),
    enabled: isLoaded && isSignedIn,
  });
  const bookings = data ?? [];

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-12">
      <header>
        <h1 className="font-display text-3xl font-bold text-nile sm:text-4xl">حجوزاتي</h1>
        <p className="mt-2 max-w-prose text-ink">
          تابع حالة طلباتك. يظهر زر التواصل مع صاحب الخدمة بعد قبول الطلب.
        </p>
      </header>

      {(!isLoaded || isLoading) && <p className="text-muted">جاري التحميل...</p>}

      {isError && (
        <div role="alert" className={`${errorBox} flex flex-wrap items-center justify-between gap-3`}>
          <p>تعذّر تحميل حجوزاتك. {error.message}</p>
          <button type="button" onClick={() => refetch()} className={secondaryBtn}>
            إعادة المحاولة
          </button>
        </div>
      )}

      {isLoaded && !isLoading && !isError && bookings.length === 0 && (
        <div className="space-y-3">
          <p className="text-ink">لم تحجز أي خدمة بعد.</p>
          <Link href="/" className={secondaryBtn}>
            استكشف المناطق
          </Link>
        </div>
      )}

      <div className="border-t border-line">
        {bookings.map((b) => (
          <article key={b.id} className="border-b border-line py-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-ink">
                {b.service?.serviceType} في {b.service?.destination.name}
              </h2>
              <span
                className={`rounded px-2 py-0.5 text-xs font-semibold ${BOOKING_STATUS_COLOR[b.status]}`}
              >
                {BOOKING_STATUS_LABEL[b.status]}
              </span>
            </div>

            <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
              <div className="flex gap-2">
                <dt className="text-muted">صاحب الخدمة:</dt>
                <dd className="text-ink">{b.service?.providerName}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-muted">تاريخ الزيارة:</dt>
                <dd className="text-ink">{formatDate(b.visitDate)}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-muted">عدد الأفراد:</dt>
                <dd className="text-ink">{b.guestsCount}</dd>
              </div>
              {b.notes && (
                <div className="flex gap-2 sm:col-span-2">
                  <dt className="text-muted">ملاحظاتك:</dt>
                  <dd className="text-ink">{b.notes}</dd>
                </div>
              )}
            </dl>

            {b.status === "pending" && (
              <p className="mt-3 text-sm text-muted">بانتظار رد صاحب الخدمة.</p>
            )}
            {b.status === "rejected" && (
              <p className="mt-3 text-sm text-muted">
                اعتذر صاحب الخدمة عن هذا الطلب. يمكنك اختيار خدمة أخرى.
              </p>
            )}

            {/* الرقم يرجع من الخادم بعد القبول فقط */}
            {b.status === "accepted" && b.service?.phone && (
              <div className="mt-4">
                <a
                  href={whatsappLink(
                    b.service.phone,
                    `مرحباً ${b.service.providerName}، بخصوص حجزي بتاريخ ${formatDate(b.visitDate)}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className={secondaryBtn}
                >
                  تواصل مع صاحب الخدمة عبر واتساب
                </a>
              </div>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}