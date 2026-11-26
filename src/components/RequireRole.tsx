"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { useRole } from "@/lib/useRole";
import type { Role } from "@/lib/types";
import { errorBox } from "@/lib/ui";

type Props = {
  roles: Role[];
  children: ReactNode;
};

// حماية الواجهة للتجربة فقط. الحماية الحقيقية في الـ proxy وفي كل API handler
// إن لم يكن للمستخدم دور مسموح، لا تُركَّب الصفحة الداخلية أصلاً، فلا تعمل استعلاماتها
export default function RequireRole({ roles, children }: Props) {
  const { isLoaded, role } = useRole();

  if (!isLoaded) {
    return <main className="mx-auto max-w-5xl px-4 py-8 text-muted">جاري التحميل...</main>;
  }

  if (!roles.includes(role)) {
    return (
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-8">
        <div role="alert" className={errorBox}>
          غير مصرّح لك بدخول هذه الصفحة.
        </div>
        <Link href="/" className="inline-flex min-h-11 items-center text-sm font-medium text-action hover:underline">
          العودة إلى الرئيسية
        </Link>
      </main>
    );
  }

  return <>{children}</>;
}