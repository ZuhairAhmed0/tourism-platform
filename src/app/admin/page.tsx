"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getJSON } from "@/lib/api";
import type { Booking, Destination, LocalService, ProviderRequest } from "@/lib/types";
import { BOOKING_STATUS_LABEL } from "@/lib/utils";
import { errorBox, secondaryBtn } from "@/lib/ui";
import { qk } from "@/lib/queryKeys";

// بطاقة رقم مختصرة (رابط إن مُرِّر href)
function Stat({ label, value, href }: { label: string; value: number; href?: string }) {
  const body = (
    <>
      <p className="font-display text-3xl font-bold text-nile">{value}</p>
      <p className="mt-1 text-sm text-ink">{label}</p>
    </>
  );
  const cls = "block rounded-md border border-line bg-white p-4";
  return href ? (
    <Link href={href} className={`${cls} hover:bg-page`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

// نظرة عامة: كل الأرقام تُحسب في المتصفح من الـ API الموجود (بدون endpoints إحصائيات)
export default function AdminOverview() {
  const destinationsQuery = useQuery({
    queryKey: qk.destinations,
    queryFn: () => getJSON<Destination[]>("/api/destinations"),
  });
  const servicesQuery = useQuery({
    queryKey: qk.services,
    queryFn: () => getJSON<LocalService[]>("/api/services"),
  });
  const bookingsQuery = useQuery({
    queryKey: qk.bookings.admin,
    queryFn: () => getJSON<Booking[]>("/api/bookings?scope=all"),
  });
  const requestsQuery = useQuery({
    queryKey: qk.providerRequests,
    queryFn: () => getJSON<ProviderRequest[]>("/api/provider-requests"),
  });

  const destinations = destinationsQuery.data;
  const services = servicesQuery.data;
  const bookings = bookingsQuery.data;
  const requests = requestsQuery.data;

  const stats = useMemo(() => {
    if (!destinations || !services || !bookings || !requests) return null;

    // الحجوزات حسب الحالة + نسبة القبول
    const byStatus = { pending: 0, accepted: 0, rejected: 0 };
    for (const b of bookings) byStatus[b.status] += 1;
    const decided = byStatus.accepted + byStatus.rejected;
    const acceptRate = decided === 0 ? null : Math.round((byStatus.accepted / decided) * 100);

    // أكثر المناطق طلباً (أول 5)
    const counts = new Map<string, number>();
    for (const b of bookings) {
      const name = b.service?.destination.name;
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    const topDestinations = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      unverified: services.filter((s) => !s.isVerified).length,
      pendingRequests: requests.filter((r) => r.status === "pending").length,
      byStatus,
      acceptRate,
      topDestinations,
      topMax: topDestinations[0]?.[1] ?? 1,
      // مناطق بلا خدمات متاحة = فجوة في التغطية
      uncovered: destinations.filter((d) => (d.availableServices ?? 0) === 0),
    };
  }, [destinations, services, bookings, requests]);

  const queries = [destinationsQuery, servicesQuery, bookingsQuery, requestsQuery];
  const failed = queries.find((q) => q.isError);
  const sectionTitle = "font-display text-2xl font-bold text-nile";

  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);

  async function handleSeed() {
    if (!confirm("هل أنت متأكد من رغبتك في إعادة تعبئة البيانات التجريبية للمنصة؟")) return;
    setSeeding(true);
    setSeedMsg(null);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشلت العملية");
      setSeedMsg("تمت تعبئة البيانات بنجاح ✅");
      queries.forEach((q) => q.refetch());
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "حدث خطأ أثناء التعبئة";
      setSeedMsg(message);
    } finally {
      setSeeding(false);
    }
  }

  return (
    <>
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-nile sm:text-4xl">نظرة عامة</h1>
          <p className="mt-2 max-w-prose text-ink">أرقام المنصة الآن، وما يحتاج إلى مراجعتك.</p>
        </div>
        <div className="flex flex-col items-start gap-1 sm:items-end">
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className={`${secondaryBtn} text-xs`}
          >
            {seeding ? "جاري تعبئة البيانات..." : "تعبئة بيانات تجريبية (Seed)"}
          </button>
          {seedMsg && <p className="text-xs text-muted">{seedMsg}</p>}
        </div>
      </header>

      {failed && (
        <div role="alert" className={`${errorBox} flex flex-wrap items-center justify-between gap-3`}>
          <p>تعذّر تحميل الإحصائيات. {failed.error?.message}</p>
          <button
            type="button"
            onClick={() => queries.forEach((q) => q.refetch())}
            className={secondaryBtn}
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {!stats && !failed && <p className="text-muted">جاري التحميل...</p>}

      {stats && destinations && services && (
        <>
          <section aria-label="أرقام عامة" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="منطقة سياحية" value={destinations.length} />
            <Stat label="خدمة" value={services.length} />
            <Stat label="خدمات تنتظر التوثيق" value={stats.unverified} href="/admin/services" />
            <Stat label="طلبات انضمام معلّقة" value={stats.pendingRequests} href="/admin/requests" />
          </section>

          <section aria-labelledby="bookings-title">
            <h2 id="bookings-title" className={sectionTitle}>
              الحجوزات
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(["pending", "accepted", "rejected"] as const).map((s) => (
                <div key={s} className="rounded-md border border-line bg-white p-4">
                  <dd className="font-display text-2xl font-bold text-nile">{stats.byStatus[s]}</dd>
                  <dt className="mt-1 text-sm text-ink">{BOOKING_STATUS_LABEL[s]}</dt>
                </div>
              ))}
              <div className="rounded-md border border-line bg-white p-4">
                <dd className="font-display text-2xl font-bold text-nile">
                  {stats.acceptRate === null ? "—" : `${stats.acceptRate}%`}
                </dd>
                <dt className="mt-1 text-sm text-ink">
                  {stats.acceptRate === null ? "نسبة القبول: لا توجد بيانات بعد" : "نسبة القبول"}
                </dt>
              </div>
            </dl>
          </section>

          <section aria-labelledby="top-title">
            <h2 id="top-title" className={sectionTitle}>
              أكثر المناطق طلباً
            </h2>
            {stats.topDestinations.length === 0 ? (
              <p className="mt-3 text-ink">لا توجد حجوزات بعد.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {stats.topDestinations.map(([name, count]) => (
                  <li key={name}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink">{name}</span>
                      <span className="font-semibold text-nile">{count} حجز</span>
                    </div>
                    {/* شريط أفقي بسيط: عرضه نسبة العدد إلى الأكبر */}
                    <div className="mt-1 h-2 rounded bg-line" aria-hidden="true">
                      <div
                        className="h-2 rounded bg-action"
                        style={{ width: `${(count / stats.topMax) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="gap-title">
            <h2 id="gap-title" className={sectionTitle}>
              مناطق بلا خدمات متاحة
            </h2>
            {stats.uncovered.length === 0 ? (
              <p className="mt-3 text-ink">كل المناطق فيها خدمات متاحة.</p>
            ) : (
              <>
                <p className="mt-2 text-sm text-muted">
                  هذه المناطق لا يستطيع السائح حجز أي خدمة فيها الآن، وهي فجوة في التغطية.
                </p>
                <ul className="mt-3 border-t border-line">
                  {stats.uncovered.map((d) => (
                    <li key={d.id} className="border-b border-line py-3 text-ink">
                      {d.name} <span className="text-sm text-muted">· ولاية {d.state}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      )}
    </>
  );
}