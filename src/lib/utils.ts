// دوال صغيرة مشتركة

// 15000 → "15,000 ج.س" (en-US لتفادي اختلاف الـ hydration)
export function formatPrice(price: number): string {
  return `${price.toLocaleString("en-US")} ج.س`;
}

// "2026-12-15T00:00:00.000Z" → "2026-12-15"
export function formatDate(iso: string): string {
  return iso.slice(0, 10);
}

// رابط واتساب: نحذف كل ما ليس رقماً، وإن بدأ بـ 0 نستبدله بـ 249 (كود السودان)
export function whatsappLink(phone: string, message?: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "249" + digits.slice(1);
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}

// لون حالة الطريق: خلفية فاتحة + نص داكن (التباين أعلى من 4.5:1)
// والنص نفسه يوضح الحالة فلا نعتمد على اللون وحده
export function roadStatusColor(status: string): string {
  if (status === "سالك") return "bg-[#DDEFE3] text-[#165A30]";
  if (status === "وعر") return "bg-[#FAEBC8] text-[#7A4B00]";
  if (status === "مغلق مؤقتاً") return "bg-[#F8DDDA] text-[#8F1D1D]";
  return "bg-[#FBE3CE] text-[#8A410A]";
}

export const BOOKING_STATUS_LABEL: Record<string, string> = {
  pending: "قيد الانتظار",
  accepted: "مقبول",
  rejected: "مرفوض",
};

// لون حالة الحجز
export const BOOKING_STATUS_COLOR: Record<string, string> = {
  pending: "bg-[#E6ECEA] text-ink",
  accepted: "bg-[#DDEFE3] text-[#165A30]",
  rejected: "bg-[#F8DDDA] text-[#8F1D1D]",
};
