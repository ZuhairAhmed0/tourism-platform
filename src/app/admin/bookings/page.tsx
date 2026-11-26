"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getJSON, sendJSON } from "@/lib/api";
import type { Booking, BookingStatus } from "@/lib/types";
import {
  BOOKING_STATUS_COLOR,
  BOOKING_STATUS_LABEL,
  formatDate,
  whatsappLink,
} from "@/lib/utils";
// import { errorBox, primaryBtn, secondaryBtn } from "@/lib/ui";
import { qk } from "@/lib/queryKeys";
import { primaryBtn, secondaryBtn } from "@/lib/ui";
import QueryState from "@/components/QueryState";

type Filter = "all" | BookingStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "pending", label: "قيد الانتظار" },
  { value: "accepted", label: "المقبولة" },
  { value: "rejected", label: "المرفوضة" },
  { value: "all", label: "الكل" },
];

// متابعة كل الحجوزات: الـ admin يقبل أو يرفض أي حجز (مثلاً عند غياب صاحب الخدمة)
export default function AdminBookings() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>("pending");

const query = useQuery({
  queryKey: qk.bookings.admin,
  queryFn: () => getJSON<Booking[]>("/api/bookings?scope=all"),
});
  const { data, isLoading, isError } = query;

  const mutation = useMutation({
    mutationFn: (v: { id: string; status: "accepted" | "rejected" }) =>
      sendJSON(`/api/bookings/${v.id}`, "PATCH", { status: v.status }),
    // يغطي كل نطاقات الحجوزات (mine, incoming, all)
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.bookings.all }),
  });

  const bookings = data ?? [];

  // عدد كل حالة لعرضه على أزرار الفلتر
  const counts: Record<Filter, number> = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    accepted: bookings.filter((b) => b.status === "accepted").length,
    rejected: bookings.filter((b) => b.status === "rejected").length,
  };

  const visible = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <>
      <header>
        <h1 className="font-display text-3xl font-bold text-nile sm:text-4xl">الحجوزات</h1>
        <p className="mt-2 max-w-prose text-ink">
          كل طلبات الحجز في المنصة. الأصل أن يردّ عليها صاحب الخدمة، وتتدخل أنت عند الحاجة.
        </p>
      </header>

      <div role="group" aria-label="تصفية الحجوزات" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium ${
              filter === f.value
                ? "border-nile bg-nile text-white"
                : "border-line bg-white text-ink hover:bg-page"
            }`}
          >
            {f.label} ({counts[f.value]})
          </button>
        ))}
      </div>
<QueryState query={query} errorTitle="تعذّر تحميل الحجوزات." />

      {!isLoading && !isError && visible.length === 0 && (
        <p className="text-ink">لا توجد حجوزات في هذا التصنيف.</p>
      )}

      <div className="border-t border-line">
        {visible.map((b) => {
          const pendingHere = mutation.isPending && mutation.variables?.id === b.id;
          return (
            <article key={b.id} className="border-b border-line py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-ink">
                  {b.service?.serviceType} — {b.service?.providerName}
                </h2>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-semibold ${BOOKING_STATUS_COLOR[b.status]}`}
                >
                  {BOOKING_STATUS_LABEL[b.status]}
                </span>
              </div>

              <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                <div className="flex gap-2">
                  <dt className="text-muted">المنطقة:</dt>
                  <dd className="text-ink">{b.service?.destination.name}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">السائح:</dt>
                  <dd className="text-ink">{b.touristName}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">هاتف السائح:</dt>
                  <dd dir="ltr" className="text-ink">
                    {b.touristPhone}
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">تاريخ الزيارة:</dt>
                  <dd className="text-ink">{formatDate(b.visitDate)}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">عدد الأفراد:</dt>
                  <dd className="text-ink">{b.guestsCount}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">تاريخ الطلب:</dt>
                  <dd className="text-ink">{formatDate(b.createdAt)}</dd>
                </div>
                {b.notes && (
                  <div className="flex gap-2 sm:col-span-2">
                    <dt className="text-muted">ملاحظات:</dt>
                    <dd className="text-ink">{b.notes}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-4 flex flex-wrap gap-2">
                {b.status !== "accepted" && (
                  <button
                    type="button"
                    disabled={pendingHere}
                    onClick={() => mutation.mutate({ id: b.id, status: "accepted" })}
                    className={primaryBtn}
                  >
                    اقبل
                  </button>
                )}
                {b.status !== "rejected" && (
                  <button
                    type="button"
                    disabled={pendingHere}
                    onClick={() => mutation.mutate({ id: b.id, status: "rejected" })}
                    className={`${secondaryBtn} text-[#8F1D1D]`}
                  >
                    {b.status === "accepted" ? "ألغِ القبول" : "ارفض"}
                  </button>
                )}
                <a
                  href={whatsappLink(
                    b.touristPhone,
                    `مرحباً ${b.touristName}، بخصوص طلب حجزك بتاريخ ${formatDate(b.visitDate)}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className={secondaryBtn}
                >
                  تواصل مع السائح
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {mutation.isError && (
        <p role="alert" className="text-sm font-medium text-[#8F1D1D]">
          لم تتغير حالة الحجز. {mutation.error.message}
        </p>
      )}
    </>
  );
}