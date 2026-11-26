"use client";
import { useQuery } from "@tanstack/react-query";
import { getJSON } from "@/lib/api";
import { qk } from "@/lib/queryKeys";
import type { LocalService } from "@/lib/types";

// الخادم يفلتر حسب الدور (المزود يرى خدماته، والمشرف يرى الكل)
export function useServices(enabled = true) {
  return useQuery({
    queryKey: qk.services,
    queryFn: () => getJSON<LocalService[]>("/api/services"),
    enabled,
  });
}