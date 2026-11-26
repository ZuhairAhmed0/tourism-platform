"use client";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/animations/gsap";
import StampBadge from "@/components/motion/StampBadge";
import type { Destination } from "@/lib/types";
import { roadStatusColor } from "@/lib/utils";

// بطاقة جاهزية الزيارة: قسيمة سفر، حالة الطريق ختم، وخط تمزيق يُرسم عند الظهور
export default function ReadinessCard({ destination }: { destination: Destination }) {
  const mutedText = "text-[#9FC1BC]";
  const tearRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !tearRef.current) return;
      gsap.from(tearRef.current, {
        scaleX: 0,
        duration: 1,
        ease: "power2.inOut",
        transformOrigin: "right center",
      });
    },
    { scope: tearRef }
  );

  return (
    <section
      aria-labelledby="readiness-title"
      className="overflow-hidden rounded-2xl bg-nile text-[#EAF2F0]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <h2 id="readiness-title" className="font-display text-xl font-bold text-white">
            بطاقة جاهزية الزيارة
          </h2>
          <p className={`mt-1 text-sm ${mutedText}`}>{destination.name}</p>
        </div>
        <div>
          <p className={`mb-2 text-xs ${mutedText}`}>حالة الطريق</p>
          <StampBadge
            text={destination.roadStatus}
            className={roadStatusColor(destination.roadStatus)}
          />
        </div>
      </div>

      {/* خط التمزيق: خط متقطع مع نصف دائرتين عند الطرفين */}
      <div className="relative h-6" aria-hidden="true">
        <div
          ref={tearRef}
          className="absolute inset-x-6 top-1/2 border-t-2 border-dashed border-ochre/70"
        />
        <span className="absolute -right-3 top-0 h-6 w-6 rounded-full bg-page" />
        <span className="absolute -left-3 top-0 h-6 w-6 rounded-full bg-page" />
      </div>

      <dl className="grid gap-5 p-5 sm:grid-cols-3 sm:p-6">
        <div>
          <dt className={`text-sm ${mutedText}`}>مواعيد العمل</dt>
          <dd className="mt-1 font-medium text-white">{destination.openingHours}</dd>
        </div>
        <div>
          <dt className={`text-sm ${mutedText}`}>رسوم الدخول</dt>
          <dd className="mt-1 font-medium text-white">{destination.entryFee}</dd>
        </div>
        <div>
          <dt className={`text-sm ${mutedText}`}>أقرب سكن ومطاعم وإسعاف</dt>
          <dd className="mt-1 font-medium text-white">{destination.nearbyFacilities}</dd>
        </div>
      </dl>

      <p className={`border-t border-[#25595C] px-5 py-3 text-sm sm:px-6 ${mutedText}`}>
        تأكد من حالة الطريق قبل السفر.
      </p>
    </section>
  );
}