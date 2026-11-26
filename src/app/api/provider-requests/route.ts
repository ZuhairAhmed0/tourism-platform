import { prisma } from "@/lib/prisma";
import { requireRole, requireSignedIn } from "@/lib/auth";
import { providerRequestSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

// GET /api/provider-requests
// ?scope=mine → طلبي أنا (أي مسجّل)، أو null إن لم أقدّم طلباً
// بدون scope  → كل الطلبات (admin فقط)، الأحدث أولاً
export async function GET(request: Request) {
  try {
    const scope = new URL(request.url).searchParams.get("scope");

    if (scope === "mine") {
      const session = await requireSignedIn();
      if (session instanceof Response) return session;

      const mine = await prisma.providerRequest.findUnique({
        where: { userId: session.userId },
        include: { destination: { select: { name: true } } },
      });
      return Response.json(mine);
    }

    const session = await requireRole("admin");
    if (session instanceof Response) return session;

    const requests = await prisma.providerRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: { destination: { select: { name: true } } },
    });
    return Response.json(requests);
  } catch {
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}

// POST /api/provider-requests → طلب الانضمام كابن منطقة (tourist فقط)
export async function POST(request: Request) {
  try {
    const session = await requireRole("tourist");
    if (session instanceof Response) return session;

    const body = await request.json().catch(() => null);
    const parsed = providerRequestSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const data = parsed.data;

    // نتأكد أن المنطقة موجودة
    const destination = await prisma.destination.findUnique({
      where: { id: data.destinationId },
    });
    if (!destination) {
      return Response.json({ error: "المنطقة غير موجودة" }, { status: 400 });
    }

    // طلب واحد لكل مستخدم: إن وُجد طلب معتمد لا نعيده إلى الانتظار
    const existing = await prisma.providerRequest.findUnique({
      where: { userId: session.userId },
    });
    if (existing?.status === "approved") {
      return Response.json(
        { error: "تمت الموافقة على طلبك. سجّل الخروج ثم ادخل من جديد لتفعيل لوحتك" },
        { status: 400 }
      );
    }

    // إعادة التقديم (مثلاً بعد الرفض) تحدّث نفس الطلب وترجعه إلى pending
    const saved = await prisma.providerRequest.upsert({
      where: { userId: session.userId },
      create: { ...data, note: data.note || null, userId: session.userId },
      update: { ...data, note: data.note || null, status: "pending" },
    });
    return Response.json(saved, { status: 201 });
  } catch {
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}