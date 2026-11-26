// اختبارات الدوال المساعدة (src/lib/utils.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BOOKING_STATUS_LABEL,
  formatDate,
  formatPrice,
  roadStatusColor,
  whatsappLink,
} from "@/lib/utils";

test("formatPrice: يضع فواصل الآلاف ويضيف ج.س", () => {
  assert.equal(formatPrice(15000), "15,000 ج.س");
  assert.equal(formatPrice(1234567), "1,234,567 ج.س");
  assert.equal(formatPrice(0), "0 ج.س");
});

test("formatDate: يأخذ التاريخ فقط من نص ISO", () => {
  assert.equal(formatDate("2026-12-15T00:00:00.000Z"), "2026-12-15");
});

test("whatsappLink: يحذف كل ما ليس رقماً", () => {
  assert.equal(whatsappLink("+249 900-000-101"), "https://wa.me/249900000101");
});

test("whatsappLink: الرقم الذي يبدأ بصفر يتحول إلى كود السودان 249", () => {
  assert.equal(whatsappLink("0912345678"), "https://wa.me/249912345678");
});

test("whatsappLink: الرسالة تُشفَّر داخل الرابط", () => {
  const link = whatsappLink("+249900000101", "مرحباً بك");
  assert.equal(link, `https://wa.me/249900000101?text=${encodeURIComponent("مرحباً بك")}`);
});

test("whatsappLink: بدون رسالة لا يوجد ?text", () => {
  assert.ok(!whatsappLink("+249900000101").includes("?text"));
});

test("roadStatusColor: كل حالة لها لون مختلف", () => {
  const colors = new Set([
    roadStatusColor("سالك"),
    roadStatusColor("وعر"),
    roadStatusColor("مغلق مؤقتاً"),
    roadStatusColor("يُنصح بالتأكد قبل السفر"),
  ]);
  assert.equal(colors.size, 4);
});

test("roadStatusColor: أي حالة غير معروفة تأخذ لون التحذير", () => {
  assert.equal(roadStatusColor("شيء آخر"), roadStatusColor("يُنصح بالتأكد قبل السفر"));
});

test("BOOKING_STATUS_LABEL: أسماء الحالات بالعربية", () => {
  assert.equal(BOOKING_STATUS_LABEL.pending, "قيد الانتظار");
  assert.equal(BOOKING_STATUS_LABEL.accepted, "مقبول");
  assert.equal(BOOKING_STATUS_LABEL.rejected, "مرفوض");
});
