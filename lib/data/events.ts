import type { CalendarKind } from "@/lib/calendar";

/** One-off events (kickoffs, open houses, showcases) for the /calendar page. */
export type SiteEvent = {
  name: string;
  slug: string;
  /** short title for the calendar chip, when `name` is too long for a day cell */
  shortName?: string;
  /** "YYYY-MM-DD", Austin local time */
  date: string;
  time?: string;
  room?: string;
  ages?: string;
  price?: string;
  description: string;
  /** handwritten note in the details, e.g. while the time is still unknown */
  note?: string;
  registerUrl?: string;
  /** the event's own page, linked from the details */
  link?: { label: string; href: string };
};

export const events: SiteEvent[] = [
  {
    name: "FRC Kickoff",
    slug: "frc-kickoff-2027",
    date: "2027-01-09",
    note: "time and details still to come",
    description:
      "Join us for the 2027 Austin-area FIRST Robotics Competition kickoff on January 9. More details will be posted as they are available.",
    link: { label: "Kickoff details →", href: "/frckickoff" },
  },
];

/**
 * Handwritten notes across a run of days on the calendar grid (breaks,
 * holidays). A run that crosses into another week or month is written again
 * on each week row it covers.
 */
export type CalendarNote = {
  start: string;
  end: string;
  text: string;
  /** only shown when this program is showing */
  kind?: CalendarKind;
};

export const calendarNotes: CalendarNote[] = [
  {
    start: "2026-11-23",
    end: "2026-11-27",
    text: "Thanksgiving week — no clubs",
    kind: "club",
  },
  // the last two weeks of December, through New Year's Day
  { start: "2026-12-20", end: "2027-01-01", text: "winter break — closed" },
  // Spring 2027
  { start: "2027-01-18", end: "2027-01-18", text: "MLK Day — no classes or clubs" },
  { start: "2027-02-15", end: "2027-02-15", text: "Presidents Day — no classes or clubs" },
  { start: "2027-03-15", end: "2027-03-21", text: "spring break — no classes or clubs" },
  { start: "2027-05-21", end: "2027-05-31", text: "getting ready for summer camps — no classes or clubs" },
];

/**
 * "We'll be announcing our 2027 programming soon" with a newsletter signup,
 * at the top of /calendar. Set to undefined once the next calendar is up.
 */
export const nextCalendar: { name: string } | undefined = undefined;
