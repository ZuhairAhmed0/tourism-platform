import { Prisma } from "@prisma/client";
import { clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { providerRequestStatusSchema } from "@/lib/validators";

// PATCH /api/provider-requests/[id] → قبول أو رفض طلب الانضمام (admin فقط)
// عند القبول يتحول دور المستخدم في Clerk إلى provider
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole("admin");
    if (session instanceof Response) return session;

    const { id } = await params;

    const body = await request.json().catch(() => null);
    const parsed = providerRequestStatusSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const existing = await prisma.providerRequest.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "غير موجود" }, { status: 404 });
    }
    if (existing.status === "approved") {
      return Response.json({ error: "تم قبول هذا الطلب سابقاً" }, { status: 400 });
    }

    // نغيّر الدور في Clerk أولاً: إن فشل لا نغيّر حالة الطلب ويمكن إعادة المحاولة
    if (parsed.data.status === "approved") {
      const client = await clerkClient(); // دالة غير متزامنة في الإصدارات الحديثة
      await client.users.updateUserMetadata(existing.userId, {
        publicMetadata: { role: "provider" },
      });
    }

    const updated = await prisma.providerRequest.update({
      where: { id },
      data: { status: parsed.data.status },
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