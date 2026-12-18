export type SeatStatus = "available" | "held" | "sold";
export type BookingStatus = "pending" | "confirmed" | "expired" | "cancelled";

export interface EventItem {
  id: string;
  title: string;
  artist: string;
  venue_name: string;
  city: string;
  description: string;
  starts_at: string;
}

export interface Seat {
  id: string;
  section: string;
  row_label: string;
  seat_number: string;
  price_cents: number;
  status: SeatStatus;
  mine: boolean;
}

export interface BookingSeat {
  seat_id: string;
  section: string;
  row_label: string;
  seat_number: string;
  price_cents: number;
}

export interface Booking {
  id: string;
  event_id: string;
  status: BookingStatus;
  total_cents: number;
  expires_at: string;
  created_at: string;
  confirmed_at: string | null;
  seats: BookingSeat[];
}

export interface PaymentResult {
  payment_id: string;
  status: "pending" | "succeeded" | "failed";
  provider: string;
  booking: Booking;
}

export interface DemoSession {
  token: string;
  user_id: string;
  expires_at: string;
}