"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignInButton, UserButton } from "@clerk/nextjs";
import { useRole } from "@/lib/useRole";
import { getNavLinks } from "@/lib/nav";
import { primaryBtn } from "@/lib/ui";

// شريط علوي: الشعار + روابط حسب دور المستخدم + الدخول
export default function Navbar() {
  const pathname = usePathname();
  const { isLoaded, isSignedIn, role } = useRole();
  const links = getNavLinks(isSignedIn, role);

  // الرئيسية فعّالة أيضاً داخل صفحات المناطق
  function isActive(href: string) {
    if (href === "/") return pathname === "/" || pathname.startsWith("/destinations");
    return pathname.startsWith(href);
  }

  const base = "inline-flex min-h-11 items-center rounded px-3 text-sm font-medium sm:px-4";
  const active = "bg-nile text-white";
  const idle = "text-ink hover:bg-page";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <nav
        aria-label="التنقل الرئيسي"
        className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2"
      >
        <Link href="/" className="font-display text-lg font-bold text-nile">
          السياحة المجتمعية في السودان
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap rounded-md border border-line p-0.5">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`${base} ${isActive(l.href) ? active : idle}`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* الدخول: لا نعرض شيئاً حتى يكتمل تحميل Clerk لتفادي الوميض */}
          {isLoaded && !isSignedIn && (
            <SignInButton mode="modal">
              <button type="button" className={primaryBtn}>
                تسجيل الدخول
              </button>
            </SignInButton>
          )}
          {isLoaded && isSignedIn && <UserButton />}
        </div>
      </nav>
    </header>
  );
}