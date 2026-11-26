// أصناف Tailwind مشتركة حتى لا نكررها في كل ملف

export const labelClass = "mb-1 block text-sm font-medium text-ink";

export const fieldClass =
  "block min-h-11 w-full rounded-md border border-line bg-white px-3 py-2 text-ink placeholder:text-muted";

export const primaryBtn =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-action px-5 py-2 text-sm font-semibold text-white hover:bg-action-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-muted";

export const secondaryBtn =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-page disabled:cursor-not-allowed disabled:text-muted";

// صندوق رسالة الخطأ
export const errorBox =
  "rounded-md border border-[#E8B4AE] bg-[#FBEFED] px-4 py-3 text-sm text-[#8F1D1D]";
