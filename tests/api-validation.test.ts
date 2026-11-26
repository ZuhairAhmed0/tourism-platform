// اختبارات الـ API: نتأكد أن المدخلات الخاطئة ترجع 400 برسالة عربية
// هذه الحالات تنتهي قبل أي استعلام، فلا نحتاج قاعدة بيانات حقيقية.
import { describe, test } from "node:test";
import assert from "node:assert/strict";

// نحتاج قيمة DATABASE_URL فقط ليُنشأ PrismaClient عند الاستيراد (لن يتصل فعلياً)
Object.assign(process.env, { NODE_ENV: "test" });
process.env.DATABASE_URL ??= "file:./dev.db";

// طلب POST/PATCH وهمي
function jsonRequest(method: "POST" | "PATCH", body: unknown) {
  return new Request("http://localhost/api/test", {
    method,
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

// في Next.js 16 قيمة params هي Promise
const ctx = { params: Promise.resolve({ id: "some-id" }) };

// نتأكد أن الرد 400 وفيه رسالة نصية
async function expectBadRequest(res: Response) {
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(typeof body.error, "string");
  assert.ok(body.error.length > 0);
}

describe("POST /api/bookings", () => {
  test("جسم فارغ → 400", async () => {
    const { POST } = await import("@/app/api/bookings/route");
    await expectBadRequest(await POST(jsonRequest("POST", {})));
  });

  test("JSON غير صالح → 400 وليس 500", async () => {
    const { POST } = await import("@/app/api/bookings/route");
    await expectBadRequest(await POST(jsonRequest("POST", "this is not json")));
  });
});

describe("POST /api/services", () => {
  test("نوع خدمة غير صحيح → 400", async () => {
    const { POST } = await import("@/app/api/services/route");
    const res = await POST(
      jsonRequest("POST", {
        destinationId: "d1",
        providerName: "عثمان إدريس",
        serviceType: "طيران",
        description: "وصف طويل بما يكفي",
        price: 1000,
        phone: "+249900000101",
      })
    );
    await expectBadRequest(res);
  });
});

describe("PATCH /api/services/[id]", () => {
  test("isAvailable ليس boolean → 400", async () => {
    const { PATCH } = await import("@/app/api/services/[id]/route");
    await expectBadRequest(await PATCH(jsonRequest("PATCH", { isAvailable: "yes" }), ctx));
  });
});

describe("PATCH /api/bookings/[id]", () => {
  test("حالة pending غير مسموحة → 400", async () => {
    const { PATCH } = await import("@/app/api/bookings/[id]/route");
    await expectBadRequest(await PATCH(jsonRequest("PATCH", { status: "pending" }), ctx));
  });
});
