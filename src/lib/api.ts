import { Booking, GroupedBookings, User, UserSummary } from "@/types";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000").replace(/\/$/, "");

/** Error carrying the backend-provided message and HTTP status. */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

async function request<T>(path: string, userId: string | null, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (userId) headers["x-user-id"] = userId;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  let body: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    if (body && typeof body === "object" && "error" in body) {
      message = String((body as { error: unknown }).error);
    }
    throw new ApiError(message, res.status);
  }

  return body as T;
}

export const api = {
  listUsers: (userId: string | null) => request<User[]>("/api/users", userId),

  createUser: (userId: string, data: { name: string; role: string }) =>
    request<User>("/api/users", userId, { method: "POST", body: JSON.stringify(data) }),

  updateUserRole: (userId: string, targetId: string, role: string) =>
    request<User>(`/api/users/${targetId}/role`, userId, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),

  deleteUser: (userId: string, targetId: string) =>
    request<{ success: boolean; deletedBookings: number }>(`/api/users/${targetId}`, userId, {
      method: "DELETE",
    }),

  summary: (userId: string) => request<UserSummary[]>("/api/users/summary", userId),

  listBookings: (userId: string) => request<Booking[]>("/api/bookings", userId),

  groupedBookings: (userId: string) => request<GroupedBookings[]>("/api/bookings/grouped", userId),

  createBooking: (userId: string, data: { startTime: string; endTime: string }) =>
    request<Booking>("/api/bookings", userId, { method: "POST", body: JSON.stringify(data) }),

  deleteBooking: (userId: string, bookingId: string) =>
    request<{ success: boolean }>(`/api/bookings/${bookingId}`, userId, { method: "DELETE" }),
};
