import { prisma } from "@/lib/prisma";

// نمنع التخزين المؤقت: البيانات تتغير عند توفّر الخدمات
export const dynamic = "force-dynamic";

// GET /api/destinations → كل المناطق مع عدد الخدمات المتاحة
export async function GET() {
  try {
    const destinations = await prisma.destination.findMany({
      orderBy: { name: "asc" },
      include: { services: { select: { isAvailable: true } } },
    });

    // نحسب availableServices ونحذف مصفوفة services من الرد
    const result = destinations.map(({ services, ...destination }) => ({
      ...destination,
      availableServices: services.filter((s) => s.isAvailable).length,
    }));

    return Response.json(result);
  } catch {
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}
