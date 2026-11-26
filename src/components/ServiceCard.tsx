"use client";

import type { LocalService } from "@/lib/types";
import { formatPrice, whatsappLink } from "@/lib/utils";
import { primaryBtn, secondaryBtn } from "@/lib/ui";

type Props = {
  service: LocalService;
  onBook: (service: LocalService) => void;
};

// صف خدمة من أحد أبناء المنطقة
export default function ServiceCard({ service, onBook }: Props) {
  const available = service.isAvailable;

  return (
    <div className="border-b border-line py-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div>
          <h3 className="text-lg font-semibold text-ink">{service.providerName}</h3>
          <p className="text-sm text-muted">{service.serviceType}</p>
        </div>
        <p className="font-display text-lg font-bold text-nile">{formatPrice(service.price)}</p>
      </div>

      {/* شارة التوثيق (للموثّقين فقط) وشارة عدم التوفر */}
      <div className="mt-2 flex flex-wrap gap-2">
        {service.isVerified && (
          <span className="rounded bg-[#F6E7BF] px-2 py-0.5 text-xs font-semibold text-[#5C4100]">
            ابن المنطقة الموثّق ✓
          </span>
        )}
        {!available && (
          <span className="rounded bg-[#E6ECEA] px-2 py-0.5 text-xs font-semibold text-muted">
            غير متاحة حالياً
          </span>
        )}
      </div>

      <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink">{service.description}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!available}
          onClick={() => onBook(service)}
          className={primaryBtn}
        >
          {available ? "احجز الخدمة" : "غير متاحة حالياً"}
        </button>
        <a
          href={whatsappLink(
            service.phone,
            `مرحباً ${service.providerName}، أود الاستفسار عن خدمة (${service.serviceType}).`
          )}
          target="_blank"
          rel="noreferrer"
          className={secondaryBtn}
        >
          تواصل عبر واتساب
        </a>
      </div>
    </div>
  );
}
