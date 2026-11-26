"use client";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/animations/gsap";
import { useRole } from "@/lib/useRole";
import { getNavLinks } from "@/lib/nav";

// فوتر بطابع التذكرة: خط رحلة متقطع في الأعلى، روابط حسب الدور، وختم في الأسفل
export default function Footer() {
  const { isSignedIn, role } = useRole();
  const links = getNavLinks(isSignedIn, role);
  const ref = useRef<HTMLElement>(null);

useGSAP(
  () => {
    if (prefersReducedMotion() || !ref.current) return;
    const items = ref.current.querySelectorAll("[data-foot]");
    if (items.length === 0) return;
    gsap.from(items, {
      y: 20,
      opacity: 0,
      duration: 0.6,
      ease: "power3.out",
      stagger: 0.1,
      scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
    });
  },
  { scope: ref }
);
  return (
    <footer ref={ref} className="mt-16 bg-nile text-[#EAF2F0]">
      {/* خط الرحلة في أعلى الفوتر */}
      <svg
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-8 w-full text-ochre/70"
        fill="none"
      >
        <path
          d="M 0 20 C 150 0, 250 40, 400 20 S 650 0, 800 20 S 1050 40, 1200 20"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="6 10"
          strokeLinecap="round"
        />
      </svg>

      <div className="mx-auto grid max-w-4xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div data-foot>
          <p className="font-display text-xl font-bold text-white">السياحة المجتمعية في السودان</p>
          <p className="mt-2 text-sm leading-relaxed text-[#9FC1BC]">
            معلومات موثوقة عن المناطق، وحجوزات مباشرة مع أبناء المنطقة المعتمدين.
          </p>
        </div>

        <nav data-foot aria-label="روابط الفوتر">
          <p className="mb-3 text-sm font-semibold text-white">روابط سريعة</p>
          <ul className="space-y-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm text-[#9FC1BC] hover:text-white hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div data-foot className="flex flex-col justify-between gap-4">
          <p className="text-sm leading-relaxed text-[#9FC1BC]">
            أسعار الخدمات يحددها أبناء المنطقة. حالة الطريق تتغير، تأكد منها قبل السفر.
          </p>
          <div
            aria-hidden="true"
            className="inline-block w-fit rounded-md border-2 border-dashed border-ochre/70 px-3 py-1 text-sm font-bold text-ochre"
          >
            رحلة سعيدة
          </div>
        </div>
      </div>

      <p className="border-t border-[#25595C] px-4 py-4 text-center text-xs text-[#9FC1BC]">
        © {new Date().getFullYear()} السياحة المجتمعية في السودان
      </p>
    </footer>
  );
}