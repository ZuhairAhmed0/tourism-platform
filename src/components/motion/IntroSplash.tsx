"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/animations/gsap";

const KEY = "sudan-intro-seen";

// نستمع لتغيّر التخزين (على الخادم لا يوجد sessionStorage فنرجع false)
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

// true = لم تُعرض الشاشة في هذه الجلسة بعد
function getSnapshot() {
  return sessionStorage.getItem(KEY) === null;
}

// على الخادم لا نعرض الافتتاح لتفادي اختلاف الـ hydration
function getServerSnapshot() {
  return false;
}

// شاشة افتتاح تظهر مرة واحدة في الجلسة: خط الرحلة يُرسم، والطائرة تتحرك، ثم تنزاح الشاشة
export default function IntroSplash() {
  const shouldShow = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // يُضبط عند الانتهاء أو التخطي، فيُخفي الشاشة في هذه الجلسة
  const [dismissed, setDismissed] = useState(false);
  const show = shouldShow && !dismissed;

  const ref = useRef<HTMLDivElement>(null);
  const planeRef = useRef<SVGGElement>(null);

  const finish = () => {
    sessionStorage.setItem(KEY, "1");
    setDismissed(true);
  };

  useGSAP(
    () => {
      if (!show || !ref.current) return;

      if (prefersReducedMotion()) {
        finish();
        return;
      }

      const tl = gsap.timeline({ onComplete: finish });
      tl.from("[data-intro-title] span", {
        y: 30,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.07,
      }).fromTo(
        "[data-route-draw]",
        { strokeDashoffset: 600 },
        { strokeDashoffset: 0, duration: 1.4, ease: "power1.inOut" },
        "-=0.2"
      );

      if (planeRef.current) {
        tl.to(
          planeRef.current,
          {
            motionPath: {
              path: "#intro-route",
              align: "#intro-route",
              alignOrigin: [0.5, 0.5],
            },
            duration: 1.4,
            ease: "power1.inOut",
          },
          "<"
        );
      }

      tl.to(ref.current, { yPercent: -100, duration: 0.8, ease: "power3.inOut", delay: 0.4 });
    },
    { scope: ref, dependencies: [show] }
  );

  if (!show) return null;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="مرحباً بك في السياحة المجتمعية في السودان"
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-nile px-6 text-center text-[#EAF2F0]"
    >
      <p className="mb-3 text-sm tracking-widest text-[#9FC1BC]">أهلاً بك في</p>
      <h2 data-intro-title className="font-display text-4xl font-bold text-white sm:text-6xl">
        {"السياحة المجتمعية".split(" ").map((w, i) => (
          <span key={i} className="me-3 inline-block">
            {w}
          </span>
        ))}
      </h2>
      <p className="mt-2 font-display text-2xl text-ochre">في السودان</p>

      {/* مسار الرحلة وطائرة تتحرك عليه */}
      <svg viewBox="0 0 800 200" className="mt-10 w-full max-w-2xl text-ochre" fill="none" aria-hidden="true">
        <path
          id="intro-route"
          data-route-draw
          d="M 20 160 C 180 20, 320 180, 460 90 S 680 30, 780 110"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="600"
          strokeDashoffset="600"
          strokeLinecap="round"
        />
        <g ref={planeRef}>
          <circle r="9" fill="#F3F6F4" />
          <circle r="4" fill="#0A7570" />
        </g>
      </svg>

      <button
        type="button"
        onClick={finish}
        className="mt-10 min-h-11 rounded-md border border-[#25595C] px-4 text-sm text-[#9FC1BC] hover:bg-[#15494C]"
      >
        تخطَّ
      </button>
    </div>
  );
}