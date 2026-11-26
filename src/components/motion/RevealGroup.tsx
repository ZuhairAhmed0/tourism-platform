"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/animations/gsap";

type Props = {
  children: ReactNode;
  className?: string;
  // أي عناصر داخله بـ data-reveal تظهر متتابعة
  // أعد التشغيل عند تغيّر triggerKey (مثلاً عند وصول البيانات أو الفلترة)
  triggerKey?: unknown;
};

export default function RevealGroup({ children, className, triggerKey }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      const items = ref.current.querySelectorAll("[data-reveal]");
      if (items.length === 0) return;
      gsap.from(items, {
        opacity: 0,
        y: 24,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.08,
        clearProps: "transform",
      });
    },
    { scope: ref, dependencies: [triggerKey] }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}