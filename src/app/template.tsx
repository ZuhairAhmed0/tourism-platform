"use client";
import type { ReactNode } from "react";
import RouteTransition from "@/components/motion/RouteTransition";

// يُعاد تركيبه عند كل تنقل، فتعمل الستارة في كل صفحة
export default function Template({ children }: { children: ReactNode }) {
  return (
    <>
      <RouteTransition />
      {children}
    </>
  );
}