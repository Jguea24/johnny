import type { AppointmentStatus } from "@/types/database";

export const appointmentTimeZone = "America/Guayaquil";
// Mainland Ecuador has no daylight saving time, so its offset is constant.
const utcOffset = "-05:00";
const slotMinutes = 60;
const dayMs = 24 * 60 * 60 * 1000;
export const maxRangeDays = 31;

export const appointmentStatusLabels: Record<AppointmentStatus, string> = {
  PENDING: "Por confirmar",
  CONFIRMED: "Confirmada",
  CANCELLED: "Cancelada",
  COMPLETED: "Completada",
};

export type TimeRange = { starts_at: string; ends_at: string };
type Scheduled = TimeRange & { time_zone: string };

export type SlotOption = Scheduled & { id: string; service_id: string };

const formatters = new Map<string, Intl.DateTimeFormat>();

function format(value: string, timeZone: string, locale: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale}|${timeZone}|${Object.entries(options).join()}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone });
    formatters.set(key, formatter);
  }
  return formatter.format(new Date(value));
}

/** Calendar day as YYYY-MM-DD in the given time zone. */
export function dayKey(value: string, timeZone = appointmentTimeZone) {
  return format(value, timeZone, "en-CA", { year: "numeric", month: "2-digit", day: "2-digit" });
}

export function formatTime(value: string, timeZone = appointmentTimeZone) {
  return format(value, timeZone, "es-EC", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

export function formatTimeRange(item: Scheduled) {
  return `${formatTime(item.starts_at, item.time_zone)} – ${formatTime(item.ends_at, item.time_zone)}`;
}

/** Formats a YYYY-MM-DD key without shifting it to another time zone. */
export function formatDay(
  key: string,
  options: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" },
) {
  const text = format(`${key}T12:00:00Z`, "UTC", "es-EC", options);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function addDays(key: string, days: number) {
  return new Date(Date.parse(`${key}T00:00:00Z`) + days * dayMs).toISOString().slice(0, 10);
}

export function overlaps(a: TimeRange, b: TimeRange) {
  return Date.parse(a.starts_at) < Date.parse(b.ends_at) && Date.parse(a.ends_at) > Date.parse(b.starts_at);
}

/** Groups items by calendar day, keeping the order they arrive in. */
export function groupByDay<T extends Scheduled>(items: T[]): [string, T[]][] {
  const days = new Map<string, T[]>();
  for (const item of items) {
    const key = dayKey(item.starts_at, item.time_zone);
    days.set(key, [...(days.get(key) ?? []), item]);
  }
  return [...days];
}

export function dayStart(key: string) {
  return new Date(`${key}T00:00:00${utcOffset}`).toISOString();
}

/** Future one-hour slots for the chosen weekdays (0 = Sunday) within the range. */
export function buildSlots({
  startDate,
  endDate,
  weekdays,
  startTime,
  endTime,
}: {
  startDate: string;
  endDate: string;
  weekdays: number[];
  startTime: string;
  endTime: string;
}): TimeRange[] {
  const slots: TimeRange[] = [];
  for (let day = startDate; day <= endDate; day = addDays(day, 1)) {
    if (!weekdays.includes(new Date(`${day}T00:00:00Z`).getUTCDay())) continue;
    const closing = Date.parse(`${day}T${endTime}:00${utcOffset}`);
    let start = Date.parse(`${day}T${startTime}:00${utcOffset}`);
    for (; start + slotMinutes * 60000 <= closing; start += slotMinutes * 60000) {
      if (start <= Date.now()) continue;
      slots.push({
        starts_at: new Date(start).toISOString(),
        ends_at: new Date(start + slotMinutes * 60000).toISOString(),
      });
    }
  }
  return slots;
}
