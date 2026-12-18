/*
 * Everything on the /calendar page, flattened to one dated item per class,
 * club meeting, or event. Built on the server from the program data files and handed
 * to the client calendar as plain data.
 */

import { classAnchor, classes, splitDescription } from "@/lib/data/classes";
import { clubs, type ClubAudience } from "@/lib/data/clubs";
import { calendarNotes, events } from "@/lib/data/events";
import {
  addDays,
  daysInMonth,
  shiftMonth,
  weekday,
  todayInAustin,
  weekdayName,
} from "@/lib/dates";

export type CalendarKind = "class" | "club" | "event";

export type CalendarItem = {
  id: string;
  kind: CalendarKind;
  /** clubs, and classes set aside for homeschool students */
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

export function getCalendarItems(): CalendarItem[] {
  const items: CalendarItem[] = [];

  const today = todayInAustin();
  for (const offering of classes) {
    // a short summary, unless the first sentence is only a hook ("Bring your
    // ideas to life!")
    const { summary } = splitDescription(offering.description);
    const description = summary.length >= 60 ? summary : offering.description;
    // the class's card leaves /programs/classes once its last date passes
    const listed = offering.sessions.some((s) => s.date >= today);
    for (const session of offering.sessions) {
      items.push({
        id: `class-${offering.slug}-${session.date}`,
        kind: "class",
        audience: session.homeschool ? "homeschool" : undefined,
        date: session.date,
        name: offering.name,
        // keep an age range like "8–12" on one line in the narrow chip
        shortName: (offering.shortName ?? offering.name).replace(
          /(\d)–(\d)/g,
          "$1\u2060–\u2060$2",
        ),
        time: session.time,
        room: offering.room,
        ages: offering.ages,
        price: offering.price,
        group: `up to ${offering.capacity} students`,
        description,
        note: session.homeschool
          ? "a daytime class for homeschool students"
          : undefined,
        chipNote: session.homeschool ? "homeschool" : undefined,
        registerUrl: session.registerUrl,
        more: listed
          ? {
              label: "about this class →",
              href: `/programs/classes#${classAnchor(offering.name)}`,
            }
          : { label: "upcoming classes →", href: "/programs/classes" },
      });
    }
  }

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
          price: meeting.price,
          priceNote: meeting.priceNote,
          group: `up to ${meeting.capacity} students`,
          description: club.description,
          note: moved
            ? `meets ${weekdayName(date)} this week, not ${usualDay}`
            : undefined,
          chipNote: moved ? `moved from ${usualDay.slice(0, 3)}.` : undefined,
          registerUrl: meeting.registerUrl,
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
