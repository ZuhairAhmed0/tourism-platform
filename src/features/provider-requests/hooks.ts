"use client";
import { useQuery } from "@tanstack/react-query";
import { getJSON } from "@/lib/api";
import { qk } from "@/lib/queryKeys";
import type { ProviderRequest } from "@/lib/types";

// طلبي أنا (null إن لم أقدّم طلباً)
export function useMyProviderRequest(enabled = true) {
  return useQuery({
    queryKey: qk.providerRequest,
    queryFn: () => getJSON<ProviderRequest | null>("/api/provider-requests?scope=mine"),
    enabled,
  });
}

// كل الطلبات (المشرف)
export function useProviderRequests() {
  return useQuery({
    queryKey: qk.providerRequests,
    queryFn: () => getJSON<ProviderRequest[]>("/api/provider-requests"),
  });
}