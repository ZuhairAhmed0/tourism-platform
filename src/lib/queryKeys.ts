// كل مفاتيح الـ cache في مكان واحد حتى لا تختلف الكتابة بين الملفات
export const qk = {
  destinations: ["destinations"] as const,
  destinationAll: ["destination"] as const, // للإبطال الشامل لكل المناطق المفردة
  destination: (id: string) => ["destination", id] as const,
  services: ["services"] as const,
  bookings: {
    all: ["bookings"] as const, // للإبطال الشامل
    mine: ["bookings", "mine"] as const,
    incoming: ["bookings", "incoming"] as const,
    admin: ["bookings", "all"] as const,
  },
  providerRequest: ["provider-request"] as const,
  providerRequests: ["provider-requests"] as const,
};