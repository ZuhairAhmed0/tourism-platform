import { prisma } from "@/lib/prisma";
import { requireRole, requireSignedIn } from "@/lib/auth";
import { bookingSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

// الحقول التي نرجعها عن الخدمة داخل الحجز
const serviceSelect = {
  id: true,
  providerName: true,
  serviceType: true,
  destination: { select: { name: true } },
} as const;

// GET /api/bookings?scope=mine|incoming|all (الافتراضي mine)
// mine     → حجوزاتي كسائح (أي مسجّل)
// incoming → الحجوزات الواردة لخدماتي (provider)
// all      → كل الحجوزات (admin فقط)
export async function GET(request: Request) {
  try {
    const scope = new URL(request.url).searchParams.get("scope") ?? "mine";

    if (scope === "mine") {
      const session = await requireSignedIn();
      if (session instanceof Response) return session;

      const bookings = await prisma.booking.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: "desc" },
        include: { service: { select: { ...serviceSelect, phone: true } } },
      });

      // خصوصية: رقم صاحب الخدمة لا يظهر للسائح إلا بعد قبول الحجز
      const safe = bookings.map((b) => {
        if (b.status === "accepted") return b;
        const { phone, ...service } = b.service;
        void phone;
        return { ...b, service };
      });
      return Response.json(safe);
    }

    if (scope === "incoming") {
      const session = await requireRole("provider", "admin");
      if (session instanceof Response) return session;

      const bookings = await prisma.booking.findMany({
        where: { service: { ownerId: session.userId } },
        orderBy: { createdAt: "desc" },
        include: { service: { select: serviceSelect } },
      });
      return Response.json(bookings);
    }

    if (scope === "all") {
      const session = await requireRole("admin");
      if (session instanceof Response) return session;

      const bookings = await prisma.booking.findMany({
        orderBy: { createdAt: "desc" },
        include: { service: { select: serviceSelect } },
      });
      return Response.json(bookings);
    }

    return Response.json({ error: "نطاق غير صحيح" }, { status: 400 });
  } catch {
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}

// POST /api/bookings → طلب حجز جديد (pending) من مستخدم مسجّل
export async function POST(request: Request) {
  try {
    const session = await requireSignedIn();
    if (session instanceof Response) return session;

    const body = await request.json().catch(() => null);
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const data = parsed.data;

    // الخدمة لازم تكون موجودة ومتاحة
    const service = await prisma.localService.findUnique({
      where: { id: data.serviceId },
    });
    if (!service || !service.isAvailable) {
      return Response.json({ error: "هذه الخدمة غير متاحة حالياً" }, { status: 400 });
    }

    // نتحقق من التاريخ: صحيح وليس في الماضي
    const visitDate = new Date(data.visitDate);
    if (Number.isNaN(visitDate.getTime())) {
      return Response.json({ error: "تاريخ الزيارة غير صحيح" }, { status: 400 });
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (visitDate < today) {
      return Response.json({ error: "لا يمكن الحجز في تاريخ سابق" }, { status: 400 });
    }

    const booking = await prisma.booking.create({
      data: {
        serviceId: data.serviceId,
        userId: session.userId,
        touristName: data.touristName,
        touristPhone: data.touristPhone,
        visitDate,
        guestsCount: data.guestsCount,
        notes: data.notes || null,
        status: "pending",
      },
    });
    return Response.json(booking, { status: 201 });
  } catch {
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}