"use client";
import type { ReactNode } from "react";
import { errorBox, secondaryBtn } from "@/lib/ui";

// الشكل الذي نحتاجه من نتيجة useQuery فقط
type QueryLike = {
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => unknown;
};

type Props = {
  query: QueryLike;
  errorTitle?: string;
  loadingText?: string;
  children?: ReactNode; // يُعرض عند نجاح التحميل إن وُجد
};

// يعرض حالة التحميل والخطأ مع إعادة المحاولة، ويعرض المحتوى عند النجاح
export default function QueryState({
  query,
  errorTitle = "تعذّر تحميل البيانات.",
  loadingText = "جاري التحميل...",
  children,
}: Props) {
  if (query.isLoading) {
    return <p className="text-muted">{loadingText}</p>;
  }

  if (query.isError) {
    return (
      <div role="alert" className={`${errorBox} flex flex-wrap items-center justify-between gap-3`}>
        <p>
          {errorTitle} {query.error?.message}
        </p>
        <button type="button" onClick={() => query.refetch()} className={secondaryBtn}>
          إعادة المحاولة
        </button>
      </div>
    );
  }

  return <>{children}</>;
}