import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { bookingStatusSchema } from "@/lib/validators";

// PATCH /api/bookings/[id] → قبول أو رفض الطلب
// provider: لحجوزات خدماته فقط، و admin: للكل
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole("provider", "admin");
    if (session instanceof Response) return session;

    const { id } = await params;

    const body = await request.json().catch(() => null);
    const parsed = bookingStatusSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const existing = await prisma.booking.findUnique({
      where: { id },
      include: { service: { select: { ownerId: true } } },
    });
    if (!existing) {
      return Response.json({ error: "غير موجود" }, { status: 404 });
    }

    // الـ provider يتعامل مع حجوزات خدماته فقط
    if (session.role === "provider" && existing.service.ownerId !== session.userId) {
      return Response.json({ error: "ليس لديك صلاحية لهذه العملية" }, { status: 403 });
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: { status: parsed.data.status },
    });
    return Response.json(booking);
  } catch (error) {
    // P2025 = السجل حُذف أثناء العملية
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "غير موجود" }, { status: 404 });
    }
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}