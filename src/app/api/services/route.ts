import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { serviceSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

// GET /api/services → provider يرى خدماته فقط، و admin يرى الكل
export async function GET() {
  try {
    const session = await requireRole("provider", "admin");
    if (session instanceof Response) return session;

    const services = await prisma.localService.findMany({
      where: session.role === "admin" ? undefined : { ownerId: session.userId },
      orderBy: { providerName: "asc" },
      include: { destination: { select: { id: true, name: true } } },
    });
    return Response.json(services);
  } catch {
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}

// POST /api/services → خدمة جديدة (provider فقط): غير موثّقة ومتاحة
export async function POST(request: Request) {
  try {
    const session = await requireRole("provider");
    if (session instanceof Response) return session;

    const body = await request.json().catch(() => null);
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      // في Zod 4 نأخذ أول رسالة من issues (بدون flatten)
      return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    // نتأكد أن المنطقة موجودة
    const destination = await prisma.destination.findUnique({
      where: { id: parsed.data.destinationId },
    });
    if (!destination) {
      return Response.json({ error: "المنطقة غير موجودة" }, { status: 400 });
    }

    // اسم المزود يحدده الخادم: من طلب الانضمام المعتمد، وإلا من حساب Clerk
    const approved = await prisma.providerRequest.findFirst({
      where: { userId: session.userId, status: "approved" },
    });
    let providerName = approved?.fullName;
    if (!providerName) {
      const user = await currentUser();
      providerName = user?.fullName || user?.username || "";
    }
    if (!providerName) {
      return Response.json({ error: "تعذّر تحديد اسمك، أضف اسمك في حسابك أولاً" }, { status: 400 });
    }

    const service = await prisma.localService.create({
      data: {
        ...parsed.data,
        providerName,
        ownerId: session.userId,
        isVerified: false,
        isAvailable: true,
      },
    });
    return Response.json(service, { status: 201 });
  } catch {
    return Response.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}