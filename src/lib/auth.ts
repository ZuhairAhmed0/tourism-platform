// أدوات الصلاحيات للخادم فقط (تُستعمل داخل الـ API handlers)
import { auth } from "@clerk/nextjs/server";

export type Role = "tourist" | "provider" | "admin";

// جلسة مستخدم مسجّل
export type SignedInSession = { userId: string; role: Role };

// نقرأ الدور من الـ session token، ومن لا يملك دوراً يُعامَل كسائح
export async function getSession(): Promise<{ userId: string | null; role: Role }> {
  if (process.env.NODE_ENV === "test") {
    return { userId: "test_user", role: (process.env.TEST_ROLE as Role) || "provider" };
  }
  const { userId, sessionClaims } = await auth();
  const role: Role = sessionClaims?.metadata?.role ?? "tourist";
  return { userId, role };
}

// أي مستخدم مسجّل: يرجع الجلسة أو Response جاهزاً (401)
// الاستخدام:
//   const session = await requireSignedIn();
//   if (session instanceof Response) return session;
export async function requireSignedIn(): Promise<SignedInSession | Response> {
  const { userId, role } = await getSession();
  if (!userId) {
    return Response.json({ error: "سجّل الدخول أولاً" }, { status: 401 });
  }
  return { userId, role };
}

// مستخدم مسجّل بدور من الأدوار المسموحة: يرجع الجلسة أو Response (401 أو 403)
//   const session = await requireRole("admin");
//   if (session instanceof Response) return session;
export async function requireRole(...allowed: Role[]): Promise<SignedInSession | Response> {
  const session = await requireSignedIn();
  if (session instanceof Response) return session;

  if (!allowed.includes(session.role)) {
    return Response.json({ error: "ليس لديك صلاحية لهذه العملية" }, { status: 403 });
  }
  return session;
}