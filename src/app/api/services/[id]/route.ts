import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { servicePatchSchema } from "@/lib/validators";

// PATCH /api/services/[id]
// provider: يغيّر isAvailable لخدمته فقط
// admin: يغيّر isAvailable و isVerified لأي خدمة
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole("provider", "admin");
    if (session instanceof Response) return session;

    const { id } = await params;

    const body = await request.json().catch(() => null);
    const parsed = servicePatchSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const { isAvailable, isVerified } = parsed.data;

    // التوثيق للـ admin فقط
    if (isVerified !== undefined && session.role !== "admin") {
      return Response.json({ error: "التوثيق من صلاحيات إدارة المنصة فقط" }, { status: 403 });
    }

    const service = await prisma.localService.findUnique({ where: { id } });
    if (!service) {
      return Response.json({ error: "غير موجود" }, { status: 404 });
    }

    // الـ provider يعدّل خدمته فقط
    if (session.role === "provider" && service.ownerId !== session.userId) {
      return Response.json({ error: "ليس لديك صلاحية لهذه العملية" }, { status: 403 });
    }

    const updated = await prisma.localService.update({
      where: { id },
      data: {
        ...(isAvailable !== undefined && { isAvailable }),
        ...(isVerified !== undefined && { isVerified }),
      },
    });
    return Response.json(updated);
  } catch (error) {
    // P2025 = السجل حُذف أثناء العملية
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "غير موجود" }, { status: 404 });
    }
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}