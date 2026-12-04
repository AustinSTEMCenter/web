/*
 * Everything on the /calendar page, flattened to one dated item per meeting,
 * lab, or event. Built on the server from the program data files and handed
 * to the client calendar as plain data.
 */

import { clubs, CLUB_CAPACITY, type ClubAudience } from "@/lib/data/clubs";
import { calendarNotes, events } from "@/lib/data/events";
import { labs } from "@/lib/data/labs";
import { getProgram } from "@/lib/data/programs";
import {
  addDays,
  daysInMonth,
  shiftMonth,
  weekday,
  weekdayName,
} from "@/lib/dates";

export type CalendarKind = "lab" | "club" | "event";

export type CalendarItem = {
  id: string;
  kind: CalendarKind;
  /** clubs only */
  audience?: ClubAudience;
  /** "YYYY-MM-DD", Austin local time */
  date: string;
  name: string;
  /** title on the calendar chip */
  shortName: string;
  time?: string;
  room?: string;
  ages?: string;
  price?: string;
  priceNote?: string;
  /** e.g. "up to 10 students" */
  group?: string;
  description: string;
  /** handwritten note in the details (a moved meeting, details still to come) */
  note?: string;
  /** handwritten note on the chip itself */
  chipNote?: string;
  registerUrl?: string;
  link?: { label: string; href: string };
  more?: { label: string; href: string };
};

export type CalendarWeekNote = {
  start: string;
  /** days the note runs across, within its week row */
  span: number;
  text: string;
  kind?: CalendarKind;
  /** the whole run of days, across every week row it covers */
  from: string;
  to: string;
};

/** "1:00–4:00 pm" → 780 (minutes after midnight), for ordering within a day */
function startMinutes(time?: string): number {
  const match = time?.match(
    /^(\d{1,2}):(\d{2})\s*(am|pm)?(?:\s*[–-]\s*(\d{1,2}):\d{2}\s*(am|pm))?/i,
  );
  if (!match) return 0;
  const hour = Number(match[1]) % 12;
  let pm = (match[3] ?? match[5] ?? "am").toLowerCase() === "pm";
  // "10:00–1:00 pm": the start borrows the end's pm only if it isn't later on the clock
  if (!match[3] && match[4] && hour > Number(match[4]) % 12) pm = !pm;
  return (hour + (pm ? 12 : 0)) * 60 + Number(match[2]);
}

const priceOf = (rows: { price: string }[] | undefined, index: number) =>
  rows?.[index]?.price;

export function getCalendarItems(): CalendarItem[] {
  const items: CalendarItem[] = [];

  for (const lab of labs) {
    items.push({
      id: `lab-${lab.slug}`,
      kind: "lab",
      date: lab.date,
      name: lab.name,
      shortName: lab.shortName ?? lab.name,
      time: lab.time,
      ages: lab.ages,
      price: lab.price,
      group: `up to ${lab.capacity} students`,
      description: lab.description,
      registerUrl: lab.registerUrl,
      more: { label: "about Sunday labs →", href: "/programs/labs" },
    });
  }

  // "$50 / session" and "$150" from the STEM Clubs pricing table
  const clubPricing = getProgram("after-school-clubs")?.pricing?.rows;
  const sessionPrice = priceOf(clubPricing, 0)?.replace(/\s*\/.*$/, "");
  const packPrice = priceOf(clubPricing, 1);

  for (const club of clubs) {
    for (const meeting of club.meetings) {
      const usualDay = meeting.day.replace(/s$/, "");
      for (const date of meeting.dates) {
        const moved = weekday(date) !== meeting.weekday;
        items.push({
          id: `club-${club.slug}-${meeting.audience}-${date}`,
          kind: "club",
          audience: meeting.audience,
          date,
          name: club.name,
          shortName: club.name,
          time: meeting.time,
          room: meeting.room,
          ages: meeting.ages,
          price: sessionPrice,
          priceNote: packPrice
            ? `per session, or 4 for ${packPrice}`
            : undefined,
          group: `up to ${CLUB_CAPACITY} students`,
          description: club.description,
          note: moved
            ? `meets ${weekdayName(date)} this week, not ${usualDay}`
            : undefined,
          chipNote: moved ? `moved from ${usualDay.slice(0, 3)}.` : undefined,
          registerUrl: club.registerUrl,
          more: {
            label: "about STEM clubs →",
            href: "/programs/after-school-clubs",
          },
        });
      }
    }
  }

  for (const event of events) {
    items.push({
      id: `event-${event.slug}`,
      kind: "event",
      date: event.date,
      name: event.name,
      shortName: event.shortName ?? event.name,
      time: event.time,
      room: event.room,
      ages: event.ages,
      price: event.price,
      description: event.description,
      note: event.note,
      registerUrl: event.registerUrl,
      link: event.link,
    });
  }

  return items.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      startMinutes(a.time) - startMinutes(b.time),
  );
}

export function getCalendarNotes(): CalendarWeekNote[] {
  const day = 24 * 60 * 60 * 1000;
  const noon = (date: string) => Date.parse(`${date}T12:00:00Z`);
  return calendarNotes.flatMap(({ start, end, text, kind }) => {
    // one piece per week row (and month) the run of days covers
    const pieces: CalendarWeekNote[] = [];
    for (let date = start; date <= end;) {
      const span = Math.min(
        Math.round((noon(end) - noon(date)) / day) + 1,
        7 - weekday(date),
        daysInMonth(date) - Number(date.slice(8)) + 1,
      );
      pieces.push({ start: date, span, text, kind, from: start, to: end });
      date = addDays(date, span);
    }
    return pieces;
  });
}

/**
 * Months the calendar can show, as "YYYY-MM": from last month (or the first
 * scheduled month, if later) through the last scheduled month, always
 * including this month.
 */
export function getCalendarMonths(items: CalendarItem[], today: string) {
  const current = today.slice(0, 7);
  const first = items[0]?.date.slice(0, 7) ?? current;
  const last = items.at(-1)?.date.slice(0, 7) ?? current;
  const lastMonth = shiftMonth(current, -1);
  let month = first > lastMonth ? first : lastMonth;
  if (month > current) month = current;
  const end = last > current ? last : current;
  const months: string[] = [];
  for (; month <= end; month = shiftMonth(month, 1)) months.push(month);
  return months;
}
