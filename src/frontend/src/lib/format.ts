import type { DateFormat } from "@/backend";

/**
 * Shared formatting helpers for the surgical logbook.
 * Dates are stored as ISO `YYYY-MM-DD` strings; month keys as `YYYY-MM`.
 */

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/**
 * Convert an ISO `YYYY-MM-DD` date string to the active institution's date
 * format — `DD/MM/YYYY` (DMY, default) or `MM/DD/YYYY` (MDY).
 */
export function formatDate(
  iso: string | null | undefined,
  dateFormat: DateFormat = "DMY" as DateFormat,
): string {
  if (!iso) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const [, year, month, day] = match;
  return dateFormat === ("MDY" as DateFormat)
    ? `${month}/${day}/${year}`
    : `${day}/${month}/${year}`;
}

/** Convert an ISO date string to a `YYYY-MM` month key. */
export function toMonthKey(iso: string | null | undefined): string {
  if (!iso) return "";
  const match = /^(\d{4})-(\d{2})/.exec(iso);
  return match ? `${match[1]}-${match[2]}` : "";
}

/** Human label for a `YYYY-MM` month key, e.g. `Mar 2025`. */
export function formatMonthKey(monthKey: string | null | undefined): string {
  if (!monthKey) return "—";
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return monthKey;
  const monthIndex = Number(match[2]) - 1;
  const label = MONTHS_SHORT[monthIndex] ?? match[2];
  return `${label} ${match[1]}`;
}

/** Long label for a `YYYY-MM` month key, e.g. `March 2025`. */
export function formatMonthKeyLong(
  monthKey: string | null | undefined,
): string {
  if (!monthKey) return "—";
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return monthKey;
  const monthIndex = Number(match[2]) - 1;
  const label = MONTHS_LONG[monthIndex] ?? match[2];
  return `${label} ${match[1]}`;
}

/** Today as an ISO `YYYY-MM-DD` string (local time). */
export function todayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Convert a Motoko nanosecond timestamp to a JS Date, or null when invalid. */
export function timestampToDate(
  timestamp: bigint | null | undefined,
): Date | null {
  if (timestamp === null || timestamp === undefined) return null;
  const date = new Date(Number(timestamp / 1_000_000n));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Format a Motoko nanosecond timestamp as `DD/MM/YYYY` (or `MM/DD/YYYY`). */
export function formatTimestamp(
  timestamp: bigint | null | undefined,
  dateFormat: DateFormat = "DMY" as DateFormat,
): string {
  const date = timestampToDate(timestamp);
  if (!date) return "—";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return dateFormat === ("MDY" as DateFormat)
    ? `${month}/${day}/${date.getFullYear()}`
    : `${day}/${month}/${date.getFullYear()}`;
}

/** Zero-pad a case sequence number for display, e.g. `007`. */
export function formatSeqNo(seqNo: bigint, width = 3): string {
  return seqNo.toString().padStart(width, "0");
}

/** Format a count with thousands separators. */
export function formatCount(value: number | bigint): string {
  return Number(value).toLocaleString("en-GB");
}
