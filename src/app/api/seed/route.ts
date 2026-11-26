import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { seedDatabase } from "@/lib/seed";

export const dynamic = "force-dynamic";

async function handleSeed(request: Request) {
  try {
    const url = new URL(request.url);
    const secret = url.searchParams.get("secret");
    const configuredSecret = process.env.ADMIN_SEED_SECRET || "acs-seed-2026";
    const isSecretValid = secret && secret === configuredSecret;

    // فحص إذا كانت قاعدة البيانات فارغة تماماً
    const existingCount = await prisma.destination.count();
    const isDatabaseEmpty = existingCount === 0;

    // إذا لم تكن قاعدة البيانات فارغة ولم يُمرَّر المفتاح السري، نتحقق من صلاحية المشرف
    if (!isDatabaseEmpty && !isSecretValid) {
      const session = await requireRole("admin");
      if (session instanceof Response) return session;
    }

    const result = await seedDatabase();

    return Response.json({
      success: true,
      message: "تمت تعبئة قاعدة البيانات بنجاح ✅",
      data: result,
    });
  } catch (error) {
    console.error("Seed error:", error);
    return Response.json(
      { error: "تعذّر تعبئة قاعدة البيانات", details: String(error) },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handleSeed(request);
}

export async function POST(request: Request) {
  return handleSeed(request);
}
