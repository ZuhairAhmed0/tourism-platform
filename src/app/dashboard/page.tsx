"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/nextjs";
import { getJSON, sendJSON } from "@/lib/api";
import type { Booking, Destination, LocalService } from "@/lib/types";
import RequireRole from "@/components/RequireRole";
import {
  BOOKING_STATUS_COLOR,
  BOOKING_STATUS_LABEL,
  formatDate,
  formatPrice,
  whatsappLink,
} from "@/lib/utils";
import { errorBox, secondaryBtn, primaryBtn } from "@/lib/ui";
import AddServiceForm from "@/components/AddServiceForm";
import { qk } from "@/lib/queryKeys";

// لوحة ابن المنطقة: الخادم يرجع خدماته وحجوزاته الواردة فقط (حسب حسابه)
function DashboardContent() {
  const queryClient = useQueryClient();
  const { user } = useUser();

  // خدماتي (الخادم يفلتر حسب المستخدم)
  const servicesQuery = useQuery({
    queryKey: qk.services,
    queryFn: () => getJSON<LocalService[]>("/api/services"),
  });
  const destinationsQuery = useQuery({
    queryKey: qk.destinations,
    queryFn: () => getJSON<Destination[]>("/api/destinations"),
  });
  // الطلبات الواردة لخدماتي
  const bookingsQuery = useQuery({
    queryKey: qk.bookings.incoming,
    queryFn: () => getJSON<Booking[]>("/api/bookings?scope=incoming"),
  });

  const myServices = servicesQuery.data ?? [];
  const destinations = destinationsQuery.data ?? [];
  const bookings = bookingsQuery.data ?? [];

  // ----- تبديل توفّر الخدمة -----
  const toggleMutation = useMutation({
    mutationFn: (v: { id: string; isAvailable: boolean }) =>
      sendJSON(`/api/services/${v.id}`, "PATCH", { isAvailable: v.isAvailable }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qk.services });
      // عدد الخدمات المتاحة يظهر في الرئيسية وصفحة المنطقة
      queryClient.invalidateQueries({ queryKey: qk.destinations });
      queryClient.invalidateQueries({ queryKey: qk.destinationAll });
    },
  });

  // ----- قبول أو رفض الطلب -----
  const statusMutation = useMutation({
    mutationFn: (v: { id: string; status: "accepted" | "rejected" }) =>
      sendJSON(`/api/bookings/${v.id}`, "PATCH", { status: v.status }),
    onSuccess: () => {
      // يغطي كل نطاقات الحجوزات (الواردة، حجوزاتي، الإدارة)
      queryClient.invalidateQueries({ queryKey: qk.bookings.all });
    },
  });

  const sectionTitle = "font-display text-2xl font-bold text-nile";

  return (
    <main className="mx-auto max-w-4xl space-y-10 px-4 py-8 sm:py-12">
      <header>
        <h1 className="font-display text-3xl font-bold text-nile sm:text-4xl">
          لوحة ابن المنطقة{user?.firstName ? `، ${user.firstName}` : ""}
        </h1>
        <p className="mt-2 max-w-prose text-ink">
          أدِر خدماتك، وردّ على طلبات الحجز القادمة من السياح.
        </p>
      </header>

      {servicesQuery.isLoading && <p className="text-muted">جاري التحميل...</p>}
      {servicesQuery.isError && (
        <div role="alert" className={`${errorBox} flex flex-wrap items-center justify-between gap-3`}>
          <p>تعذّر تحميل الخدمات. {servicesQuery.error.message}</p>
          <button type="button" onClick={() => servicesQuery.refetch()} className={secondaryBtn}>
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* خدماتي */}
      <section aria-labelledby="my-services">
        <h2 id="my-services" className={sectionTitle}>
          خدماتي
        </h2>

        {!servicesQuery.isLoading && myServices.length === 0 ? (
          <p className="mt-3 text-ink">
            لا توجد خدمات لديك بعد. أضف خدمتك الأولى من النموذج أدناه.
          </p>
        ) : (
          <div className="mt-3 border-t border-line">
            {myServices.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4"
              >
                <div>
                  <p className="font-semibold text-ink">{s.serviceType}</p>
                  <p className="text-sm text-muted">{s.destination?.name}</p>
                  <p className="text-sm text-ink">{formatPrice(s.price)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {/* حالة التوثيق: يغيّرها الـ admin فقط */}
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold ${
                      s.isVerified ? "bg-[#F6E7BF] text-[#5C4100]" : "bg-[#E6ECEA] text-muted"
                    }`}
                  >
                    {s.isVerified ? "موثّقة ✓" : "بانتظار التوثيق"}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold ${
                      s.isAvailable ? "bg-[#DDEFE3] text-[#165A30]" : "bg-[#E6ECEA] text-muted"
                    }`}
                  >
                    {s.isAvailable ? "متاحة" : "غير متاحة"}
                  </span>
                  <button
                    type="button"
                    disabled={toggleMutation.isPending && toggleMutation.variables?.id === s.id}
                    onClick={() => toggleMutation.mutate({ id: s.id, isAvailable: !s.isAvailable })}
                    className={secondaryBtn}
                  >
                    {s.isAvailable ? "أوقف الخدمة" : "فعّل الخدمة"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {toggleMutation.isError && (
          <p role="alert" className="mt-3 text-sm font-medium text-[#8F1D1D]">
            لم يتغير توفّر الخدمة. {toggleMutation.error.message}
          </p>
        )}
      </section>

      {/* إضافة خدمة */}
      <section aria-labelledby="add-service">
        <h2 id="add-service" className={`${sectionTitle} mb-3`}>
          أضف خدمة جديدة
        </h2>
        <AddServiceForm destinations={destinations} />
      </section>

      {/* الطلبات الواردة */}
      <section aria-labelledby="incoming">
        <h2 id="incoming" className={sectionTitle}>
          الطلبات الواردة
        </h2>

        {bookingsQuery.isLoading && <p className="mt-3 text-muted">جاري التحميل...</p>}
        {bookingsQuery.isError && (
          <p role="alert" className="mt-3 text-sm font-medium text-[#8F1D1D]">
            تعذّر تحميل الطلبات. {bookingsQuery.error.message}
          </p>
        )}
        {!bookingsQuery.isLoading && !bookingsQuery.isError && bookings.length === 0 && (
          <p className="mt-3 text-ink">
            لا توجد طلبات حتى الآن. عندما يحجز سائح إحدى خدماتك سيظهر طلبه هنا.
          </p>
        )}

        <div className="mt-3 border-t border-line">
          {bookings.map((b) => {
            const pendingHere = statusMutation.isPending && statusMutation.variables?.id === b.id;
            return (
              <article key={b.id} className="border-b border-line py-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-ink">{b.touristName}</h3>
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold ${BOOKING_STATUS_COLOR[b.status]}`}
                  >
                    {BOOKING_STATUS_LABEL[b.status]}
                  </span>
                </div>

                <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  <div className="flex gap-2">
                    <dt className="text-muted">الخدمة:</dt>
                    <dd className="text-ink">
                      {b.service?.serviceType} في {b.service?.destination.name}
                    </dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="text-muted">الهاتف:</dt>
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
                  {b.notes && (
                    <div className="flex gap-2 sm:col-span-2">
                      <dt className="text-muted">ملاحظات:</dt>
                      <dd className="text-ink">{b.notes}</dd>
                    </div>
                  )}
                </dl>

                <div className="mt-4 flex flex-wrap gap-2">
                  {b.status === "pending" && (
                    <>
                      <button
                        type="button"
                        disabled={pendingHere}
                        onClick={() => statusMutation.mutate({ id: b.id, status: "accepted" })}
                        className={primaryBtn}
                      >
                        اقبل الطلب
                      </button>
                      <button
                        type="button"
                        disabled={pendingHere}
                        onClick={() => statusMutation.mutate({ id: b.id, status: "rejected" })}
                        className={`${secondaryBtn} text-[#8F1D1D]`}
                      >
                        ارفض الطلب
                      </button>
                    </>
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
                    تواصل عبر واتساب
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {statusMutation.isError && (
          <p role="alert" className="mt-3 text-sm font-medium text-[#8F1D1D]">
            لم تتغير حالة الطلب. {statusMutation.error.message}
          </p>
        )}
      </section>
    </main>
  );
}


export default function Dashboard() {
  return (
    <RequireRole roles={["provider", "admin"]}>
      <DashboardContent />
    </RequireRole>
  );
}