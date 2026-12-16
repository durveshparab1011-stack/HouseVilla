import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format INR amounts in Indian Lakh / Crore style:
 * e.g. 18500000 -> "Rs 1.85 Cr", 4200000 -> "Rs 42 Lac", 28000 -> "Rs 28,000"
 */
export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return "Not stated";
  }
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 10_000_000) {
    const cr = abs / 10_000_000;
    return `${sign}Rs ${cr.toFixed(cr >= 10 ? 1 : 2).replace(/\.00$/, "")} Cr`;
  }
  if (abs >= 100_000) {
    const lac = abs / 100_000;
    return `${sign}Rs ${lac.toFixed(lac % 1 === 0 ? 0 : 1)} Lac`;
  }
  return `${sign}Rs ${abs.toLocaleString("en-IN")}`;
}

/**
 * Format ISO timestamp in DD MMM YYYY (Asia/Kolkata).
 */
export function formatISTDate(iso: string | Date | null | undefined): string {
  if (!iso) return "Not recorded";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "Invalid date";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).formatToParts(d);
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  return `${day} ${month} ${year}`;
}

/**
 * Format ISO timestamp in 12-hour IST time (e.g. "07:30 PM").
 */
export function formatISTTime(iso: string | Date | null | undefined): string {
  if (!iso) return "Not recorded";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "Invalid time";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

/**
 * Format ISO timestamp in "DD MMM YYYY, hh:mm AM/PM IST".
 */
export function formatISTDateTime(iso: string | Date | null | undefined): string {
  if (!iso) return "Not recorded";
  return `${formatISTDate(iso)}, ${formatISTTime(iso)} IST`;
}

/**
 * Format Indian +91 phone number; mask middle digits when masked = true.
 */
export function formatPhoneIN(phone: string | null | undefined, masked = false): string {
  if (!phone) return "Not recorded";
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) return phone;
  if (masked) {
    return `+91 ${digits.slice(0, 2)}XXX XX${digits.slice(7)}`;
  }
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

/**
 * Format duration in minutes/hours cleanly.
 */
export function formatElapsedMinutes(min: number | null | undefined): string {
  if (min === null || min === undefined) return "Not measurable";
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
