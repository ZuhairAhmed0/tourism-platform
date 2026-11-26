"use client";

// قراءة الدور في الواجهة (للتجربة فقط: إخفاء الأزرار، والحماية الحقيقية في الـ API)
import { useAuth } from "@clerk/nextjs";
import type { Role } from "@/lib/auth"; // نوع فقط، لا يدخل كود الخادم في المتصفح

export function useRole(): {
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null;
  role: Role;
} {
  const { isLoaded, isSignedIn, userId, sessionClaims } = useAuth();
  const role: Role = sessionClaims?.metadata?.role ?? "tourist";
  return { isLoaded, isSignedIn: !!isSignedIn, userId: userId ?? null, role };
}