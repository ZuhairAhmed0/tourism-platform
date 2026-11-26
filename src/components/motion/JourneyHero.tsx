"use client";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/animations/gsap";

const TITLE_WORDS = ["اختر", "وجهتك،", "واحجز", "مع", "أهلها"];

// الرأس الرئيسي: كلمات تظهر واحدة بعد الأخرى، وطائرة صغيرة تسير على خط الرحلة
export default function JourneyHero({ subtitle }: { subtitle: string }) {
  const ref = useRef<HTMLElement>(null);
  const planeRef = useRef<SVGGElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap
        .timeline()
        .from("[data-word]", {
          y: 28,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.08,
        })
        .from("[data-sub]", { opacity: 0, y: 12, duration: 0.5 }, "-=0.2")
        .from("[data-route]", { opacity: 0, duration: 0.8 }, 0.2);

      if (planeRef.current) {
        gsap.to(planeRef.current, {
          motionPath: {
            path: "#journey-route",
            align: "#journey-route",
            alignOrigin: [0.5, 0.5],
          },
          duration: 9,
          ease: "none",
          repeat: -1,
        });
      }
    },
    { scope: ref }
  );

  return (
    <section ref={ref} className="mb-8 sm:mb-10">
      <h1 className="font-display text-3xl font-bold leading-tight text-nile sm:text-4xl">
        {TITLE_WORDS.map((w, i) => (
          <span key={i} data-word className="me-2 inline-block">
            {w}
          </span>
        ))}
      </h1>

      <p data-sub className="mt-3 max-w-prose leading-relaxed text-ink">
        {subtitle}
      </p>

      {/* خط الرحلة: منحنى متقطع وطائرة تتحرك عليه */}
      <svg
        data-route
        viewBox="0 0 800 120"
        aria-hidden="true"
        className="mt-6 h-20 w-full text-ochre sm:h-24"
        fill="none"
      >
        <path
          id="journey-route"
          d="M 20 90 C 160 10, 300 110, 420 50 S 640 20, 780 60"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="6 10"
          strokeLinecap="round"
        />
        <g ref={planeRef}>
          <circle r="7" fill="#0A7570" />
          <circle r="3" fill="#F3F6F4" />
        </g>
      </svg>
    </section>
  );
}