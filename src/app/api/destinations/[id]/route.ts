import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { destinationPatchSchema } from "@/lib/validators";

// GET /api/destinations/[id] → المنطقة + خدماتها (الموثّقة أولاً ثم الأرخص)
// عام: يراه الجميع بدون تسجيل دخول
// في Next.js 16 قيمة params هي Promise ولازم نستعمل await
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const destination = await prisma.destination.findUnique({
      where: { id },
      include: {
        services: { orderBy: [{ isVerified: "desc" }, { price: "asc" }] },
      },
    });

    if (!destination) {
      return Response.json({ error: "غير موجود" }, { status: 404 });
    }
    return Response.json(destination);
  } catch {
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}

// PATCH /api/destinations/[id] → تحديث بطاقة جاهزية الزيارة (admin فقط)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole("admin");
    if (session instanceof Response) return session;

    const { id } = await params;

    const body = await request.json().catch(() => null);
    const parsed = destinationPatchSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    // نسجّل وقت آخر تحديث للبطاقة
    const destination = await prisma.destination.update({
      where: { id },
      data: { ...parsed.data, lastVerifiedAt: new Date() },
    });
    return Response.json(destination);
  } catch (error) {
    // P2025 = المنطقة غير موجودة
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return Response.json({ error: "غير موجود" }, { status: 404 });
    }
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}