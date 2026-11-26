"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import RequireRole from "@/components/RequireRole";

const links = [
  { href: "/admin", label: "نظرة عامة" },
  { href: "/admin/services", label: "الخدمات" },
  { href: "/admin/requests", label: "طلبات الانضمام" },
  { href: "/admin/bookings", label: "الحجوزات" },
  { href: "/admin/destinations", label: "المناطق" },
];

// الهيكل المرئي لصفحات الإدارة (الشريط الجانبي والمحتوى)
function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // الرئيسية فعّالة عند المطابقة التامة فقط، وغيرها بـ startsWith
  function isActive(href: string) {
    return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
  }

  const base = "inline-flex min-h-11 items-center rounded px-3 text-sm font-medium sm:px-4";

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:py-12">
      <nav
        aria-label="تنقل الإدارة"
        className="flex flex-wrap gap-1 rounded-md border border-line bg-white p-0.5"
      >
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={isActive(l.href) ? "page" : undefined}
            className={`${base} ${isActive(l.href) ? "bg-nile text-white" : "text-ink hover:bg-page"}`}
          >
            {l.label}
          </Link>
        ))}
      </nav>

      {children}
    </main>
  );
}

// حماية الإدارة: فقط المشرف يرى المحتوى
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole roles={["admin"]}>
      <AdminShell>{children}</AdminShell>
    </RequireRole>
  );
}