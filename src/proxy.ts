// ملف الحماية في Next.js 16 (اسمه proxy.ts وليس middleware.ts)
// ⚠️ هذا للتجربة فقط (إعادة توجيه الصفحات). الحماية الفعلية داخل كل API handler.
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);
const isProviderRoute = createRouteMatcher(["/dashboard(.*)"]);
const isSignedInRoute = createRouteMatcher(["/my-bookings(.*)", "/become-provider(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  // الصفحات العامة تمر بدون فحص
  if (!isAdminRoute(req) && !isProviderRoute(req) && !isSignedInRoute(req)) return;

  const { userId, sessionClaims } = await auth();
  const role = sessionClaims?.metadata?.role ?? "tourist";

  let allowed = !!userId; // أي مستخدم مسجّل
  if (isAdminRoute(req)) allowed = role === "admin";
  else if (isProviderRoute(req)) allowed = role === "provider" || role === "admin";

  // غير المسموح له يرجع للصفحة الرئيسية
  if (!allowed) return NextResponse.redirect(new URL("/", req.url));
});

export const config = {
  matcher: [
    // نتخطى ملفات Next الداخلية والملفات الثابتة
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // ونشمل مسارات الـ API دائماً
    "/(api|trpc)(.*)",
  ],
};