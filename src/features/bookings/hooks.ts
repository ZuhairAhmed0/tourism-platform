"use client";
import { useQuery } from "@tanstack/react-query";
import { getJSON } from "@/lib/api";
import { qk } from "@/lib/queryKeys";
import type { Booking } from "@/lib/types";

export function useMyBookings(enabled = true) {
  return useQuery({
    queryKey: qk.bookings.mine,
    queryFn: () => getJSON<Booking[]>("/api/bookings?scope=mine"),
    enabled,
  });
}

export function useIncomingBookings() {
  return useQuery({
    queryKey: qk.bookings.incoming,
    queryFn: () => getJSON<Booking[]>("/api/bookings?scope=incoming"),
  });
}

export function useAllBookings() {
  return useQuery({
    queryKey: qk.bookings.admin,
    queryFn: () => getJSON<Booking[]>("/api/bookings?scope=all"),
  });
}