"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/animations/gsap";

type Props = {
  src: string;
  alt: string;
  className?: string;
  children?: ReactNode; // طبقة تُعرض فوق الصورة
};

// صورة تتحرك ببطء مع التمرير. تنظيف الـ ScrollTrigger يتم تلقائياً عبر useGSAP
export default function ParallaxImage({ src, alt, className = "", children }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !imgRef.current || !wrapRef.current) return;
      gsap.fromTo(
        imgRef.current,
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: {
            trigger: wrapRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    },
    { scope: wrapRef }
  );

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      {/* الارتفاع 116% يعطي مساحة للحركة دون ظهور حواف */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className="h-[116%] w-full object-cover"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
      {children}
    </div>
  );
}