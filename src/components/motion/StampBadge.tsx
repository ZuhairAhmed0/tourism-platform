"use client";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/animations/gsap";

type Props = { text: string; className?: string };

// ختم سفر يُضرب على البطاقة: يهبط بقوة ثم يستقر مائلاً قليلاً كختم الجواز
export default function StampBadge({ text, className = "" }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      gsap.fromTo(
        ref.current,
        { scale: 1.9, rotate: -20, opacity: 0 },
        {
          scale: 1,
          rotate: -6,
          opacity: 1,
          duration: 0.5,
          ease: "back.out(2.2)",
          delay: 0.4,
        }
      );
    },
    { scope: ref, dependencies: [text] }
  );

  return (
    <span
      ref={ref}
      className={`inline-block rounded-md border-2 border-dashed px-3 py-1 font-display text-lg font-bold ${className}`}
    >
      {text}
    </span>
  );
}