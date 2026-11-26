"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getJSON, sendJSON } from "@/lib/api";
import type { LocalService } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
// import { errorBox, primaryBtn, secondaryBtn } from "@/lib/ui";
import { qk } from "@/lib/queryKeys";
import { primaryBtn, secondaryBtn } from "@/lib/ui";
import QueryState from "@/components/QueryState";

// توثيق الخدمات: الـ admin يمنح شارة "ابن المنطقة الموثّق" أو يسحبها
export default function AdminServices() {
  const queryClient = useQueryClient();
  const [onlyUnverified, setOnlyUnverified] = useState(true);

const query = useQuery({
  queryKey: qk.services,
  queryFn: () => getJSON<LocalService[]>("/api/services"),
});
const { data, isLoading, isError } = query;

  const verifyMutation = useMutation({
    mutationFn: (v: { id: string; isVerified: boolean }) =>
      sendJSON(`/api/services/${v.id}`, "PATCH", { isVerified: v.isVerified }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.services });
      // الشارة تظهر في الرئيسية وصفحة المنطقة
      queryClient.invalidateQueries({ queryKey: qk.destinations });
      queryClient.invalidateQueries({ queryKey: qk.destinationAll });
    },
  });

  const services = data ?? [];
  const visible = onlyUnverified ? services.filter((s) => !s.isVerified) : services;

  const th = "px-3 py-2 text-start text-sm font-semibold text-muted";
  const td = "px-3 py-3 text-sm text-ink";

  return (
    <>
      <header>
        <h1 className="font-display text-3xl font-bold text-nile sm:text-4xl">الخدمات</h1>
        <p className="mt-2 max-w-prose text-ink">
          راجع الخدمات الجديدة ووثّق من تتأكد أنه من أبناء المنطقة.
        </p>
      </header>

      <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-ink">
        <input
          type="checkbox"
          checked={onlyUnverified}
          onChange={(e) => setOnlyUnverified(e.target.checked)}
          className="h-5 w-5"
        />
        غير الموثّقة فقط
      </label>

  <QueryState query={query} errorTitle="تعذّر تحميل الخدمات." />

      {!isLoading && !isError && visible.length === 0 && (
        <p className="text-ink">لا توجد خدمات تطابق الفلتر.</p>
      )}

      {visible.length > 0 && (
        <div className="overflow-x-auto rounded-md border border-line bg-white">
          <table className="w-full min-w-[40rem]">
            <thead className="border-b border-line">
              <tr>
                <th scope="col" className={th}>المزود</th>
                <th scope="col" className={th}>النوع</th>
                <th scope="col" className={th}>المنطقة</th>
                <th scope="col" className={th}>السعر</th>
                <th scope="col" className={th}>التوثيق</th>
                <th scope="col" className={th}>التوفر</th>
                <th scope="col" className={th}>إجراء</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => {
                const pendingHere =
                  verifyMutation.isPending && verifyMutation.variables?.id === s.id;
                return (
                  <tr key={s.id} className="border-b border-line last:border-b-0">
                    <td className={`${td} font-medium`}>{s.providerName}</td>
                    <td className={td}>{s.serviceType}</td>
                    <td className={td}>{s.destination?.name}</td>
                    <td className={td}>{formatPrice(s.price)}</td>
                    <td className={td}>
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                          s.isVerified ? "bg-[#F6E7BF] text-[#5C4100]" : "bg-[#E6ECEA] text-muted"
                        }`}
                      >
                        {s.isVerified ? "موثّقة ✓" : "غير موثّقة"}
                      </span>
                    </td>
                    <td className={td}>
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                          s.isAvailable ? "bg-[#DDEFE3] text-[#165A30]" : "bg-[#E6ECEA] text-muted"
                        }`}
                      >
                        {s.isAvailable ? "متاحة" : "غير متاحة"}
                      </span>
                    </td>
                    <td className={td}>
                      <button
                        type="button"
                        disabled={pendingHere}
                        onClick={() =>
                          verifyMutation.mutate({ id: s.id, isVerified: !s.isVerified })
                        }
                        className={s.isVerified ? secondaryBtn : primaryBtn}
                      >
                        {s.isVerified ? "ألغِ التوثيق" : "وثّق"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {verifyMutation.isError && (
        <p role="alert" className="text-sm font-medium text-[#8F1D1D]">
          لم يتغير التوثيق. {verifyMutation.error.message}
        </p>
      )}
    </>
  );
}