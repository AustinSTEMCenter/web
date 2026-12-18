/*
 * Field-trip availability. Dates are "YYYY-MM-DD" and times "HH:MM", both in
 * Austin local time, so nothing here depends on the server's or visitor's
 * time zone.
 *
 * Open days follow the Spring 2027 programming calendar: Tuesdays and
 * Thursdays, 9:00–3:00, in a morning slot (starting at 9:00) or an afternoon
 * slot (ending at 3:00). To connect the company calendar, fill in
 * `getBusyIntervals` (e.g. Google Calendar's freebusy API) — everything
 * downstream already subtracts busy time.
 */

import { getProgram } from "@/lib/data/programs";
import { todayInAustin, weekday } from "@/lib/dates";

export type Window = { start: string; end: string };
export type DayAvailability = { date: string; windows: Window[] };
export type BusyInterval = { date: string; start: string; end: string };

const DAY: Window = { start: "09:00", end: "15:00" };
const OPEN_HOURS: Record<number, Window[]> = {
  2: [DAY], // Tue
  4: [DAY], // Thu
};
// TODO(content): confirm booking lead time.
const LEAD_DAYS = 14;
// the field-trip days on the spring calendar; summer isn't scheduled yet
const FIRST_DATE = "2027-01-12";
const LAST_DATE = "2027-05-20";

// Whole days that can't be requested: holidays and days already booked.
// Add to this until the company calendar is connected below.
const CLOSED_DATES = new Set([
  "2026-11-17", // field trip already booked (see the clubs schedule)
  "2026-11-26", // Thanksgiving
  "2026-11-27",
  "2026-12-21", // winter break (last two weeks of December, see /calendar)
  "2026-12-22",
  "2026-12-23",
  "2026-12-24",
  "2026-12-25",
  "2026-12-28",
  "2026-12-29",
  "2026-12-30",
  "2026-12-31",
  "2027-01-01",
  "2027-01-18", // MLK Day
  "2027-02-15", // Presidents' Day
  "2027-03-16", // spring break (March 15–21)
  "2027-03-18",
]);

// TODO(calendar): take (from, to) and return the company calendar's booked
// time in that range. Nothing is blocked off until then.
async function getBusyIntervals(): Promise<BusyInterval[]> {
  return [];
}

export async function getFieldTripAvailability(): Promise<DayAvailability[]> {
  const today = todayInAustin();
  const lead = addDays(today, LEAD_DAYS);
  const from = lead > FIRST_DATE ? lead : FIRST_DATE;
  const to = LAST_DATE;
  const busy = await getBusyIntervals();

  const days: DayAvailability[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    if (CLOSED_DATES.has(date)) continue;
    const open = OPEN_HOURS[weekday(date)] ?? [];
    const taken = busy.filter((b) => b.date === date);
    const windows = open.flatMap((w) => subtract(w, taken));
    if (windows.length > 0) days.push({ date, windows });
  }
  return days;
}

/**
 * The morning slot (starting when the day opens) and the afternoon slot
 * (ending when it closes) for a trip of `hours`, where they're still open.
 */
export function startTimes(windows: Window[], hours: number): string[] {
  const length = hours * 60;
  const slots = [toMinutes(DAY.start), toMinutes(DAY.end) - length].filter(
    (t, i, all) => all.indexOf(t) === i,
  );
  return slots
    .filter((t) =>
      windows.some(
        (w) => toMinutes(w.start) <= t && t + length <= toMinutes(w.end),
      ),
    )
    .map(fromMinutes);
}

export function addMinutes(time: string, minutes: number): string {
  return fromMinutes(toMinutes(time) + minutes);
}

/** "09:00" → "9:00 am" */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** "2026-10-20" → "Tuesday, October 20" */
export function formatDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function subtract(window: Window, busy: BusyInterval[]): Window[] {
  let pieces = [window];
  for (const b of busy) {
    pieces = pieces.flatMap((p) => {
      if (b.end <= p.start || b.start >= p.end) return [p];
      return [
        { start: p.start, end: b.start },
        { start: b.end, end: p.end },
      ].filter((piece) => piece.start < piece.end);
    });
  }
  return pieces;
}

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const fromMinutes = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Bookable experiences, from the Field Trips pricing table in programs.ts. */
export const fieldTripExperiences = (
  getProgram("field-trips")?.pricing?.rows ?? []
).map((row) => ({
  name: row.option,
  price: row.price,
  description: row.description,
  duration: row.duration ?? "",
  hours: parseFloat(row.duration ?? "") || 2,
  capacity: row.capacity,
}));
