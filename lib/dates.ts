/*
 * Calendar dates are "YYYY-MM-DD" strings in Austin local time, so nothing
 * depends on the server's or visitor's time zone.
 */

export const TIME_ZONE = "America/Chicago";

export function todayInAustin(): string {
  // en-CA formats as YYYY-MM-DD
  return new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}

const asUtcNoon = (date: string) => new Date(`${date}T12:00:00Z`);

export const weekday = (date: string) => asUtcNoon(date).getUTCDay();

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  asUtcNoon(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

/** "2026-11-01" → "Sunday" */
export const weekdayName = (date: string) => format(date, { weekday: "long" });

/** "2026-11-01" → { weekday: "Sun", month: "Nov", day: "1" } */
export function dateParts(date: string) {
  return {
    weekday: format(date, { weekday: "short" }),
    month: format(date, { month: "short" }),
    day: format(date, { day: "numeric" }),
  };
}

/** "2026-12-06" → "Sunday, December 6" */
export const longDate = (date: string) =>
  format(date, { weekday: "long", month: "long", day: "numeric" });

/** "2026-12" → "December" (or "Dec" with `short`) */
export const monthName = (month: string, short = false) =>
  format(`${month}-01`, { month: short ? "short" : "long" });

/** "2026-12-28" + 7 → "2027-01-04" */
export function addDays(date: string, days: number) {
  const shifted = asUtcNoon(date);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().slice(0, 10);
}

/** "2026-12" (or any date in it) → 31 */
export const daysInMonth = (month: string) =>
  new Date(
    Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0),
  ).getUTCDate();

/** "2026-12" + 1 → "2027-01" */
export function shiftMonth(month: string, by: number) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1 + by, 1)).toISOString().slice(0, 7);
}
