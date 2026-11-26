"use client";
// قبول/رفض الحجز: كان مكرراً في صفحتي المشرف والمزود، الآن في مكان واحد
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sendJSON } from "@/lib/api";
import { qk } from "@/lib/queryKeys";

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; status: "accepted" | "rejected" }) =>
      sendJSON(`/api/bookings/${v.id}`, "PATCH", { status: v.status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk.bookings.all }),
  });
}