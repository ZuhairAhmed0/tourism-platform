"use client";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/animations/gsap";

// ستارة خفيفة تنزاح عند كل تنقل: تظهر من الأسفل ثم تختفي وتكشف الصفحة الجديدة
export default function RouteTransition() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      gsap
        .timeline()
        .fromTo(
          ref.current,
          { yPercent: 0 },
          { yPercent: -100, duration: 0.7, ease: "power3.inOut", delay: 0.05 }
        )
        .set(ref.current, { yPercent: 100 });
    },
    { scope: ref }
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] bg-nile"
    >
      {/* خط الرحلة على الستارة */}
      <svg viewBox="0 0 800 120" className="absolute bottom-1/3 left-0 w-full text-ochre/60" fill="none">
        <path
          d="M 20 90 C 160 10, 300 110, 420 50 S 640 20, 780 60"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="6 10"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}