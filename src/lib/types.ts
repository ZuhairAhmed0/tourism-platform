// أنواع TypeScript مشتركة للواجهة
import type { SERVICE_TYPES, BOOKING_STATUSES } from "@/lib/validators";

export type ServiceType = (typeof SERVICE_TYPES)[number];
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

// الأدوار الثلاثة (نفس النوع المستعمل في src/lib/auth.ts)
export type Role = "tourist" | "provider" | "admin";

export type ProviderRequestStatus = "pending" | "approved" | "rejected";

export type LocalService = {
  id: string;
  destinationId: string;
  providerName: string;
  serviceType: ServiceType;
  description: string;
  price: number;
  phone: string;
  isVerified: boolean;
  isAvailable: boolean;
  // معرّف مستخدم Clerk صاحب الخدمة (null للبيانات التجريبية)
  ownerId?: string | null;
  // تأتي من GET /api/services فقط
  destination?: { id: string; name: string };
};

export type Destination = {
  id: string;
  name: string;
  state: string;
  description: string;
  imageUrl: string;
  openingHours: string;
  entryFee: string;
  roadStatus: string;
  nearbyFacilities: string;
  // آخر مرة حدّث فيها الـ admin بطاقة الجاهزية
  lastVerifiedAt?: string | null;
  // تأتي من GET /api/destinations
  availableServices?: number;
  // تأتي من GET /api/destinations/[id]
  services?: LocalService[];
};

export type Booking = {
  id: string;
  serviceId: string;
  // معرّف مستخدم Clerk الذي أنشأ الحجز
  userId?: string | null;
  touristName: string;
  touristPhone: string;
  visitDate: string; // نص ISO
  guestsCount: number;
  notes: string | null;
  status: BookingStatus;
  createdAt: string; // نص ISO
  // تأتي من GET /api/bookings
  service?: {
    id: string;
    providerName: string;
    serviceType: ServiceType;
    // يرجع للسائح فقط بعد قبول الحجز (scope=mine)
    phone?: string;
    destination: { name: string };
  };
};

// طلب الانضمام كابن منطقة
export type ProviderRequest = {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  destinationId: string;
  serviceType: ServiceType;
  note: string | null;
  status: ProviderRequestStatus;
  createdAt: string; // نص ISO
  destination?: { name: string };
};