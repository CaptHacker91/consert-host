import type { Booking, DemoSession, EventItem, PaymentResult, Seat } from "../types";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000").replace(/\/$/, "");

const SESSION_KEY = "encore.session";

export class ApiError extends Error {
  status: number;
  details?: Record<string, unknown>;

  constructor(status: number, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function readSession(): DemoSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as DemoSession;
    if (new Date(session.expires_at).getTime() <= Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

async function createSession(): Promise<DemoSession> {
  const res = await fetch(`${API_BASE_URL}/auth/demo-session`, { method: "POST" });
  if (!res.ok) throw new ApiError(res.status, "Could not start a session. Please refresh.");
  const session = (await res.json()) as DemoSession;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

async function getSession(): Promise<DemoSession> {
  return readSession() ?? (await createSession());
}

async function request<T>(path: string, init: RequestInit = {}, authed = false): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (init.body) headers["Content-Type"] = "application/json";
  if (authed) headers.Authorization = `Bearer ${(await getSession()).token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers: { ...headers, ...(init.headers as Record<string, string>) } });
  } catch {
    throw new ApiError(0, "Cannot reach the booking service. Check your connection and try again.");
  }

  const text = await res.text();
  const data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  if (!res.ok) {
    const detail = data.detail;
    const message = typeof detail === "string" ? detail : `Request failed (${res.status})`;
    throw new ApiError(res.status, message, data.details as Record<string, unknown> | undefined);
  }
  return data as T;
}

export const api = {
  listEvents: () => request<EventItem[]>("/events"),
  getEvent: (id: string) => request<EventItem>(`/events/${id}`),
  getSeats: (eventId: string) => request<Seat[]>(`/events/${eventId}/seats`, {}, true),
  holdSeats: (eventId: string, seatIds: string[]) =>
    request<Booking>(
      "/bookings/hold",
      { method: "POST", body: JSON.stringify({ event_id: eventId, seat_ids: seatIds }) },
      true,
    ),
  getBooking: (id: string) => request<Booking>(`/bookings/${id}`, {}, true),
  cancelBooking: (id: string) => request<Booking>(`/bookings/${id}/cancel`, { method: "POST" }, true),
  mockPay: (bookingId: string, outcome: "success" | "failure", idempotencyKey: string) =>
    request<PaymentResult>(
      "/payments/mock",
      {
        method: "POST",
        body: JSON.stringify({ booking_id: bookingId, outcome }),
        headers: { "Idempotency-Key": idempotencyKey },
      },
      true,
    ),
};