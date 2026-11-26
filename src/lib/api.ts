// دوال بسيطة للتواصل مع الـ API (تُستخدم مع TanStack Query)

const NETWORK_ERROR = "تعذّر الاتصال بالخادم. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.";

// نقرأ رسالة الخطأ التي أرسلها الـ API ({ error: "..." }) وإلا نستعمل رسالة عامة
async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    if (body && typeof body.error === "string") return body.error;
  } catch {
    // الرد ليس JSON، نكمل بالرسالة العامة
  }
  return fallback;
}

export async function getJSON<T>(url: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new Error(NETWORK_ERROR);
  }
  if (!res.ok) {
    throw new Error(await readError(res, "تعذّر تحميل البيانات. أعد المحاولة بعد قليل."));
  }
  return res.json();
}

export async function sendJSON<T>(
  url: string,
  method: "POST" | "PATCH",
  body: unknown
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(NETWORK_ERROR);
  }
  if (!res.ok) {
    throw new Error(await readError(res, "لم تكتمل العملية. أعد المحاولة بعد قليل."));
  }
  return res.json();
}
