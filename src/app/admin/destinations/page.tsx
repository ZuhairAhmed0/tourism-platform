"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getJSON, sendJSON } from "@/lib/api";
import type { Destination } from "@/lib/types";
import { ROAD_STATUSES, destinationPatchSchema } from "@/lib/validators";
import { formatDate, roadStatusColor } from "@/lib/utils";
// import { errorBox, fieldClass, labelClass, primaryBtn, secondaryBtn } from "@/lib/ui";
import { qk } from "@/lib/queryKeys";
import { fieldClass, labelClass, primaryBtn, secondaryBtn , errorBox} from "@/lib/ui";
import QueryState from "@/components/QueryState";

// نموذج تعديل بطاقة الجاهزية (يُنشأ عند الفتح فقط، فتؤخذ القيم الابتدائية من المنطقة)
function EditCardForm({
  destination,
  onDone,
}: {
  destination: Destination;
  onDone: (saved: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [openingHours, setOpeningHours] = useState(destination.openingHours);
  const [entryFee, setEntryFee] = useState(destination.entryFee);
  const [roadStatus, setRoadStatus] = useState(destination.roadStatus);
  const [nearbyFacilities, setNearbyFacilities] = useState(destination.nearbyFacilities);
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (body: unknown) =>
      sendJSON<Destination>(`/api/destinations/${destination.id}`, "PATCH", body),
    onSuccess: () => {
      // البطاقة تظهر في الرئيسية وصفحة المنطقة
      queryClient.invalidateQueries({ queryKey: qk.destinations });
      queryClient.invalidateQueries({ queryKey: qk.destinationAll });
      onDone(true);
    },
  });

  function handleSubmit() {
    setFormError(null);
    const parsed = destinationPatchSchema.safeParse({
      openingHours: openingHours.trim(),
      entryFee: entryFee.trim(),
      roadStatus,
      nearbyFacilities: nearbyFacilities.trim(),
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0].message);
      return;
    }
    mutation.mutate(parsed.data);
  }

  const id = destination.id;

  

  return (
    <div
      role="group"
      aria-label={`تعديل بطاقة ${destination.name}`}
      className="mt-4 grid gap-4 border-t border-line pt-4"
    >
      <div>
        <label htmlFor={`hours-${id}`} className={labelClass}>
          مواعيد العمل
        </label>
        <input
          id={`hours-${id}`}
          type="text"
          value={openingHours}
          onChange={(e) => setOpeningHours(e.target.value)}
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor={`fee-${id}`} className={labelClass}>
          رسوم الدخول
        </label>
        <input
          id={`fee-${id}`}
          type="text"
          value={entryFee}
          onChange={(e) => setEntryFee(e.target.value)}
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor={`road-${id}`} className={labelClass}>
          حالة الطريق
        </label>
        <select
          id={`road-${id}`}
          value={roadStatus}
          onChange={(e) => setRoadStatus(e.target.value)}
          className={fieldClass}
        >
          {ROAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`facilities-${id}`} className={labelClass}>
          أقرب المرافق (سكن، مطاعم، إسعاف)
        </label>
        <textarea
          id={`facilities-${id}`}
          rows={3}
          value={nearbyFacilities}
          onChange={(e) => setNearbyFacilities(e.target.value)}
          className={fieldClass}
        />
      </div>

      {(formError || mutation.isError) && (
        <p role="alert" className={errorBox}>
          {formError ?? mutation.error?.message}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={mutation.isPending}
          className={primaryBtn}
        >
          {mutation.isPending ? "جاري الحفظ..." : "احفظ البطاقة"}
        </button>
        <button
          type="button"
          onClick={() => onDone(false)}
          disabled={mutation.isPending}
          className={secondaryBtn}
        >
          إلغاء
        </button>
      </div>
    </div>
  );
}

// الـ admin يحدّث بطاقة جاهزية الزيارة لكل منطقة
export default function AdminDestinations() {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

const query = useQuery({
  queryKey: qk.destinations,
  queryFn: () => getJSON<Destination[]>("/api/destinations"),
});
const { data, isLoading, isError } = query;

  const destinations = data ?? [];

  return (
    <>
      <header>
        <h1 className="font-display text-3xl font-bold text-nile sm:text-4xl">
          بطاقات المناطق
        </h1>
        <p className="mt-2 max-w-prose text-ink">
          حدّث مواعيد العمل والرسوم وحالة الطريق حتى يعرف السائح ما ينتظره قبل السفر.
        </p>
      </header>

      <p
        role="note"
        className="rounded-md border border-[#E8D49A] bg-[#FBF3DC] px-4 py-3 text-sm font-medium text-[#5C4100]"
      >
        لا تضع حالة &quot;سالك&quot; إلا عن تأكد، فالوضع الأمني يتغير.
      </p>

      {savedMessage && (
        <p
          role="status"
          className="rounded-md border border-[#B7DCC3] bg-[#DDEFE3] px-4 py-3 text-sm font-medium text-[#165A30]"
        >
          {savedMessage}
        </p>
      )}
<QueryState query={query} errorTitle="تعذّر تحميل المناطق." />

      {!isLoading && !isError && destinations.length === 0 && (
        <p className="text-ink">لا توجد مناطق بعد.</p>
      )}

      <ul className="grid gap-4">
        {destinations.map((d) => {
          const isEditing = editingId === d.id;
          return (
            <li key={d.id} className="rounded-md border border-line bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-nile">{d.name}</h2>
                  <p className="text-sm text-muted">{d.state}</p>
                  <p className="mt-1 text-sm text-muted">
                    {d.lastVerifiedAt
                      ? `آخر تحديث: ${formatDate(d.lastVerifiedAt)}`
                      : "لم تُحدَّث بعد"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold ${roadStatusColor(
                      d.roadStatus
                    )}`}
                  >
                    {d.roadStatus}
                  </span>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => {
                        setSavedMessage(null);
                        setEditingId(d.id);
                      }}
                      className={secondaryBtn}
                    >
                      عدّل البطاقة
                    </button>
                  )}
                </div>
              </div>

              {isEditing && (
                <EditCardForm
                  destination={d}
                  onDone={(saved) => {
                    setEditingId(null);
                    if (saved) setSavedMessage("تم تحديث البطاقة");
                  }}
                />
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}