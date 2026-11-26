"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SERVICE_TYPES } from "@/lib/validators";
import type {  LocalService } from "@/lib/types";
import { errorBox, secondaryBtn } from "@/lib/ui";
import ReadinessCard from "@/components/ReadinessCard";
import ServiceCard from "@/components/ServiceCard";
import BookingDialog from "@/components/BookingDialog";
import { useDestination } from "@/features/destinations/hooks";
import ParallaxImage from "@/components/motion/ParallaxImage";

export default function DestinationPage() {
  // الصفحة Client فنأخذ id من useParams
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, error, refetch } = useDestination(id);
  const [typeFilter, setTypeFilter] = useState<string>("الكل");
  const [selected, setSelected] = useState<LocalService | null>(null);

  const backLink = (
    <Link href="/" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-action hover:underline">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 5l7 7-7 7" />
      </svg>
      كل المناطق
    </Link>
  );

  if (isLoading) {
    return <main className="mx-auto max-w-4xl px-4 py-8 text-muted">جاري التحميل...</main>;
  }

  if (error || !data) {
    // الـ API يرجع "غير موجود" مع 404
    const notFound = error?.message === "غير موجود";
    return (
      <main className="mx-auto max-w-4xl space-y-4 px-4 py-8">
        {backLink}
        <div role="alert" className={errorBox}>
          {notFound
            ? "هذه المنطقة غير موجودة. ربما الرابط غير صحيح، ارجع لقائمة المناطق واختر منها."
            : "تعذّر تحميل المنطقة. تأكد من اتصالك بالإنترنت ثم أعد المحاولة."}
        </div>
        {!notFound && (
          <button type="button" onClick={() => refetch()} className={secondaryBtn}>
            إعادة المحاولة
          </button>
        )}
      </main>
    );
  }

  // فلترة الخدمات حسب النوع في المتصفح
  const services = data.services ?? [];
  const visible =
    typeFilter === "الكل" ? services : services.filter((s) => s.serviceType === typeFilter);

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:py-8">
      {backLink}

      {/* رأس الصفحة: الصورة والاسم والوصف */}
       <section className="space-y-4">
        <ParallaxImage
          src={data.imageUrl}
          alt={data.name}
          className="h-56 rounded-md bg-nile sm:h-80"
        >
          {/* تدرّج داكن يجعل العنوان مقروءاً فوق الصورة */}
          <div className="absolute inset-0 bg-linear-to-t from-nile via-nile/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
            <p className="text-sm text-[#9FC1BC]">ولاية {data.state}</p>
            <h1 className="font-display text-3xl font-bold sm:text-5xl">{data.name}</h1>
          </div>
        </ParallaxImage>
        <p className="max-w-prose leading-relaxed text-ink">{data.description}</p>
      </section>

      <ReadinessCard destination={data} />

      {/* خدمات أبناء المنطقة */}
      <section aria-labelledby="services-title">
        <h2 id="services-title" className="font-display text-2xl font-bold text-nile">
          أبناء المنطقة المعتمدون
        </h2>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="نوع الخدمة">
          {["الكل", ...SERVICE_TYPES].map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={typeFilter === type}
              onClick={() => setTypeFilter(type)}
              className={`min-h-11 rounded-md border px-4 text-sm font-medium ${
                typeFilter === type
                  ? "border-nile bg-nile text-white"
                  : "border-line bg-white text-ink hover:bg-page"
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="mt-6 text-ink">
            لا توجد خدمات من هذا النوع في هذه المنطقة. جرّب نوعاً آخر أو اختر «الكل».
          </p>
        ) : (
          <div className="mt-2 border-t border-line">
            {visible.map((s) => (
              <ServiceCard key={s.id} service={s} onBook={setSelected} />
            ))}
          </div>
        )}
      </section>

      <BookingDialog service={selected} onClose={() => setSelected(null)} />
    </main>
  );
}
