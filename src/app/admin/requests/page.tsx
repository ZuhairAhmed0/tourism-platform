"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getJSON, sendJSON } from "@/lib/api";
import type { ProviderRequest, ProviderRequestStatus } from "@/lib/types";
import { formatDate, whatsappLink } from "@/lib/utils";
// import { errorBox, primaryBtn, secondaryBtn } from "@/lib/ui";
import { qk } from "@/lib/queryKeys";
import { primaryBtn, secondaryBtn } from "@/lib/ui";
import QueryState from "@/components/QueryState";

const STATUS_LABEL: Record<ProviderRequestStatus, string> = {
  pending: "قيد المراجعة",
  approved: "مقبول",
  rejected: "مرفوض",
};

const STATUS_COLOR: Record<ProviderRequestStatus, string> = {
  pending: "bg-[#E6ECEA] text-ink",
  approved: "bg-[#DDEFE3] text-[#165A30]",
  rejected: "bg-[#F8DDDA] text-[#8F1D1D]",
};

// مراجعة طلبات الانضمام: القبول يحوّل دور المستخدم إلى provider
export default function AdminRequests() {
  const queryClient = useQueryClient();
  const [approvedNotice, setApprovedNotice] = useState(false);

const query = useQuery({
  queryKey: qk.providerRequests,
  queryFn: () => getJSON<ProviderRequest[]>("/api/provider-requests"),
});
const { data, isLoading, isError } = query;

  const mutation = useMutation({
    mutationFn: (v: { id: string; status: "approved" | "rejected" }) =>
      sendJSON(`/api/provider-requests/${v.id}`, "PATCH", { status: v.status }),
    onSuccess: (_data, v) => {
      setApprovedNotice(v.status === "approved");
      queryClient.invalidateQueries({ queryKey: qk.providerRequests });
    },
    onMutate: () => setApprovedNotice(false),
  });

  // المعلّقة أولاً، وداخل كل مجموعة الأحدث أولاً
  const requests = [...(data ?? [])].sort((a, b) => {
    const pa = a.status === "pending" ? 0 : 1;
    const pb = b.status === "pending" ? 0 : 1;
    if (pa !== pb) return pa - pb;
    return b.createdAt.localeCompare(a.createdAt);
  });

  return (
    <>
      <header>
        <h1 className="font-display text-3xl font-bold text-nile sm:text-4xl">طلبات الانضمام</h1>
        <p className="mt-2 max-w-prose text-ink">
          راجع طلبات السياح الراغبين في تقديم خدماتهم كأبناء منطقة.
        </p>
      </header>

      {approvedNotice && (
        <p role="status" className="rounded-md bg-[#DDEFE3] px-4 py-3 text-[#165A30]">
          تم تفعيل دور ابن المنطقة، سيظهر للمستخدم بعد تحديث الجلسة (تسجيل خروج ثم دخول).
        </p>
      )}

 <QueryState query={query} errorTitle="تعذّر تحميل الطلبات." />

      {!isLoading && !isError && requests.length === 0 && (
        <p className="text-ink">لا توجد طلبات انضمام.</p>
      )}

      <div className="border-t border-line">
        {requests.map((r) => {
          const pendingHere = mutation.isPending && mutation.variables?.id === r.id;
          return (
            <article key={r.id} className="border-b border-line py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-ink">{r.fullName}</h2>
                <span className={`rounded px-2 py-0.5 text-xs font-semibold ${STATUS_COLOR[r.status]}`}>
                  {STATUS_LABEL[r.status]}
                </span>
              </div>

              <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                <div className="flex gap-2">
                  <dt className="text-muted">الهاتف:</dt>
                  <dd dir="ltr" className="text-ink">
                    {r.phone}
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">المنطقة:</dt>
                  <dd className="text-ink">{r.destination?.name}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">نوع الخدمة:</dt>
                  <dd className="text-ink">{r.serviceType}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">تاريخ التقديم:</dt>
                  <dd className="text-ink">{formatDate(r.createdAt)}</dd>
                </div>
                {r.note && (
                  <div className="flex gap-2 sm:col-span-2">
                    <dt className="text-muted">ملاحظة:</dt>
                    <dd className="text-ink">{r.note}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-4 flex flex-wrap gap-2">
                {/* المرفوض يمكن قبوله لاحقاً، والمقبول لا أزرار له */}
                {r.status !== "approved" && (
                  <button
                    type="button"
                    disabled={pendingHere}
                    onClick={() => mutation.mutate({ id: r.id, status: "approved" })}
                    className={primaryBtn}
                  >
                    اقبل
                  </button>
                )}
                {r.status === "pending" && (
                  <button
                    type="button"
                    disabled={pendingHere}
                    onClick={() => mutation.mutate({ id: r.id, status: "rejected" })}
                    className={`${secondaryBtn} text-[#8F1D1D]`}
                  >
                    ارفض
                  </button>
                )}
                <a
                  href={whatsappLink(r.phone, `مرحباً ${r.fullName}، بخصوص طلب انضمامك كابن منطقة.`)}
                  target="_blank"
                  rel="noreferrer"
                  className={secondaryBtn}
                >
                  تواصل عبر واتساب
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {mutation.isError && (
        <p role="alert" className="text-sm font-medium text-[#8F1D1D]">
          لم تتغير حالة الطلب. {mutation.error.message}
        </p>
      )}
    </>
  );
}