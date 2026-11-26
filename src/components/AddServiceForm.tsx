"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sendJSON } from "@/lib/api";
import { SERVICE_TYPES, serviceSchema } from "@/lib/validators";
import type { Destination } from "@/lib/types";
import { fieldClass, labelClass, primaryBtn } from "@/lib/ui";
import { qk } from "@/lib/queryKeys";

type Props = {
  destinations: Destination[];
};

const emptyForm = {
  destinationId: "",
  serviceType: SERVICE_TYPES[0] as string,
  description: "",
  price: "",
  phone: "",
};

// نموذج إضافة خدمة جديدة (اسم المزود يحدده الخادم من حساب المستخدم)
export default function AddServiceForm({ destinations }: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const mutation = useMutation({
    mutationFn: (data: unknown) => sendJSON("/api/services", "POST", data),
    onSuccess: () => {
      // نحدّث قوائم الخدمات والمناطق ثم نفرّغ النموذج
      queryClient.invalidateQueries({ queryKey: qk.services });
      queryClient.invalidateQueries({ queryKey: qk.destinations });
      queryClient.invalidateQueries({ queryKey: qk.destinationAll });
      setForm(emptyForm);
      setSuccess(true);
    },
    onError: (e: Error) => setError(e.message),
  });

  function update(field: keyof typeof emptyForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSuccess(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // نتحقق قبل الإرسال ونعرض أول رسالة خطأ
    const parsed = serviceSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    mutation.mutate(parsed.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-md border border-line bg-white p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="s-dest" className={labelClass}>
            المنطقة
          </label>
          <select
            id="s-dest"
            value={form.destinationId}
            onChange={(e) => update("destinationId", e.target.value)}
            className={fieldClass}
          >
            <option value="">اختر المنطقة</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="s-type" className={labelClass}>
            نوع الخدمة
          </label>
          <select
            id="s-type"
            value={form.serviceType}
            onChange={(e) => update("serviceType", e.target.value)}
            className={fieldClass}
          >
            {SERVICE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="s-desc" className={labelClass}>
          وصف الخدمة
        </label>
        <textarea
          id="s-desc"
          rows={3}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="s-price" className={labelClass}>
            السعر بالجنيه السوداني
          </label>
          <input
            id="s-price"
            type="number"
            min={1}
            value={form.price}
            onChange={(e) => update("price", e.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="s-phone" className={labelClass}>
            رقم واتساب
          </label>
          <input
            id="s-phone"
            type="tel"
            dir="ltr"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className={`${fieldClass} text-right`}
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-[#8F1D1D]">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="text-sm font-medium text-[#165A30]">
          تمت إضافة الخدمة وظهرت في قائمة خدماتك.
        </p>
      )}

      <button type="submit" disabled={mutation.isPending} className={primaryBtn}>
        {mutation.isPending ? "جاري الإضافة..." : "أضف الخدمة"}
      </button>

      <p className="text-sm text-muted">
        الخدمة الجديدة تظهر بدون شارة التوثيق حتى يراجعها فريق المنصة.
      </p>
    </form>
  );
}