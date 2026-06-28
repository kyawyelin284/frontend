import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formats an ISO UTC string into a readable local date-time string. */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Converts a value from a datetime-local input into an ISO 8601 UTC string. */
export function localInputToIso(localValue: string): string {
  // datetime-local has no timezone; interpret as local time, convert to UTC ISO.
  return new Date(localValue).toISOString();
}
