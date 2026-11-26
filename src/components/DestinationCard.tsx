"use client";

import Link from "next/link";
import type { Destination } from "@/lib/types";
import { roadStatusColor } from "@/lib/utils";

// صف منطقة سياحية داخل القائمة (كله رابط لصفحة المنطقة)
export default function DestinationCard({ destination }: { destination: Destination }) {
  const available = destination.availableServices ?? 0;

  return (
    <Link
      href={`/destinations/${destination.id}`}
      className="group flex gap-4 border-b border-line px-1 py-5 hover:bg-white"
    >
      {/* الصورة: إن فشل تحميلها نخفيها فتبقى الكتلة الملوّنة */}
      <div className="h-24 w-28 shrink-0 overflow-hidden rounded-md bg-[#C9DCD8] sm:h-28 sm:w-40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={destination.imageUrl}
          alt=""
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h3 className="font-display text-xl font-bold text-nile group-hover:underline">
            {destination.name}
          </h3>
          <span className="text-sm text-muted">ولاية {destination.state}</span>
        </div>

        <p className="mt-1 line-clamp-2 text-sm text-ink">{destination.description}</p>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <span
            className={`rounded px-2 py-0.5 text-xs font-semibold ${roadStatusColor(
              destination.roadStatus
            )}`}
          >
            الطريق: {destination.roadStatus}
          </span>
          <span className="text-sm text-muted">
            {available === 0 ? "لا توجد خدمات متاحة" : `${available} خدمات متاحة`}
          </span>
        </div>
      </div>

      {/* سهم يشير لليسار (اتجاه التقدم في الواجهة العربية) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="hidden h-5 w-5 shrink-0 self-center text-muted sm:block"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </Link>
  );
}
