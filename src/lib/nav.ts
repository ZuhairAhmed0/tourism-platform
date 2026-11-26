import type { Role } from "@/lib/types";

export type NavLink = { href: string; label: string };

// مصدر واحد لروابط الشريط العلوي والفوتر، حسب الدور
// الإخفاء هنا للتجربة فقط، والحماية الحقيقية في الـ proxy والـ API
export function getNavLinks(isSignedIn: boolean, role: Role): NavLink[] {
  const links: NavLink[] = [{ href: "/", label: "المناطق" }];
  if (!isSignedIn) return links;

  links.push({ href: "/my-bookings", label: "حجوزاتي" });
  if (role === "tourist") links.push({ href: "/become-provider", label: "انضم كابن منطقة" });
  if (role === "provider") links.push({ href: "/dashboard", label: "لوحتي" });
  if (role === "admin") links.push({ href: "/admin", label: "الإدارة" });
  return links;
}