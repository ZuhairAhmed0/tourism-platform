"use client";

import { useMemo, useState } from "react";
import { useDestinations } from "@/features/destinations/hooks";
import { errorBox, fieldClass, secondaryBtn } from "@/lib/ui";
import DestinationCard from "@/components/DestinationCard";
import RevealGroup from "@/components/motion/RevealGroup";
import JourneyHero from "@/components/motion/JourneyHero";

export default function Home() {
  const { data, isLoading, isError, refetch } = useDestinations();

  // حالة الفلترة (في المتصفح لأن عدد المناطق قليل)
  const [search, setSearch] = useState("");
  const [state, setState] = useState("");

  // الولايات تُستخرج من البيانات نفسها
  const states = useMemo(
    () => Array.from(new Set((data ?? []).map((d) => d.state))),
    [data]
  );

  // نطبق البحث بالاسم + الولاية
  const filtered = useMemo(() => {
    const q = search.trim();
    return (data ?? []).filter(
      (d) => (!q || d.name.includes(q)) && (!state || d.state === state)
    );
  }, [data, search, state]);

  function resetFilters() {
    setSearch("");
    setState("");
  }

  const noData = !isLoading && !isError && (data ?? []).length === 0;
  const noMatch = !isLoading && !isError && !noData && filtered.length === 0;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      {/* ترحيب: عنوان واحد وجملة توضح الفكرة */}
<JourneyHero subtitle="لكل منطقة بطاقة جاهزية فيها حالة الطريق ومواعيد العمل والرسوم. وتحتها خدمات يقدمها أبناء المنطقة أنفسهم: إرشاد وضيافة وأكل شعبي ومواصلات." />

      {/* البحث والفلترة */}
      <section aria-label="البحث والفلترة" className="mb-2 flex flex-col gap-3 sm:flex-row">
        <div className="sm:flex-1">
          <label htmlFor="search" className="sr-only">
            ابحث باسم المنطقة
          </label>
          <input
            id="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المنطقة"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="state" className="sr-only">
            الولاية
          </label>
          <select
            id="state"
            value={state}
            onChange={(e) => setState(e.target.value)}
            className={`${fieldClass} sm:w-48`}
          >
            <option value="">كل الولايات</option>
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </section>

      <p aria-live="polite" className="mb-4 text-sm text-muted">
        {!isLoading && !isError ? `${filtered.length} من ${data?.length ?? 0} مناطق` : "\u00A0"}
      </p>

      {/* الحالات: تحميل / خطأ / لا بيانات / لا نتائج / القائمة */}
      {isLoading && <p className="text-muted">جاري التحميل...</p>}

      {isError && (
        <div role="alert" className={`${errorBox} flex flex-wrap items-center justify-between gap-3`}>
          <p>تعذّر تحميل المناطق. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.</p>
          <button type="button" onClick={() => refetch()} className={secondaryBtn}>
            إعادة المحاولة
          </button>
        </div>
      )}

      {noData && <p className="text-ink">لم تُضف أي منطقة بعد.</p>}

      {noMatch && (
        <div className="space-y-3">
          <p className="text-ink">لا توجد مناطق مطابقة. جرّب كلمة أقصر أو اختر «كل الولايات».</p>
          <button type="button" onClick={resetFilters} className={secondaryBtn}>
            مسح البحث
          </button>
        </div>
      )}

 <RevealGroup triggerKey={filtered.length}>
        <ul className="border-t border-line">
          {filtered.map((d) => (
            <li key={d.id} data-reveal>
              <DestinationCard destination={d} />
            </li>
          ))}
        </ul>
      </RevealGroup>
    </main>
  );
}
