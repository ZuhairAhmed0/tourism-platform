"use client";
// منطق جلب المناطق فقط، بلا أي JSX
import { useQuery } from "@tanstack/react-query";
import { getJSON } from "@/lib/api";
import { qk } from "@/lib/queryKeys";
import type { Destination } from "@/lib/types";

export function useDestinations() {
  return useQuery({
    queryKey: qk.destinations,
    queryFn: () => getJSON<Destination[]>("/api/destinations"),
  });
}

export function useDestination(id: string) {
  return useQuery({
    queryKey: qk.destination(id),
    queryFn: () => getJSON<Destination>(`/api/destinations/${id}`),
    retry: false, // لا نعيد المحاولة حتى تظهر رسالة 404 بسرعة
  });
}