export type Role = "admin" | "owner" | "user";

export interface User {
  id: string;
  name: string;
  role: Role;
}

export interface Booking {
  id: string;
  userId: string;
  startTime: string;
  endTime: string;
  createdAt: string;
  userName?: string | null;
}

export interface GroupedBookings {
  userId: string;
  userName: string | null;
  bookings: Booking[];
}

export interface UserSummary {
  userId: string;
  userName: string | null;
  role: Role | null;
  totalBookings: number;
}
