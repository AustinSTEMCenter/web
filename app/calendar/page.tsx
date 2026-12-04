import type { Metadata } from "next";
import Link from "next/link";
import { MonthCalendar } from "@/components/month-calendar";
import { NextCalendarNote } from "@/components/next-calendar-note";
import { Annotation, NoteCard, PageIntro } from "@/components/notebook";
import {
  getCalendarItems,
  getCalendarMonths,
  getCalendarNotes,
} from "@/lib/calendar";
import { nextCalendar } from "@/lib/data/events";
import { todayInAustin } from "@/lib/dates";

export const metadata: Metadata = {
  alternates: { canonical: "/calendar" },
  title: "Calendar",
  description:
    "Sunday labs, STEM club meetings, and events at the Austin STEM Center, month by month.",
};

// keep "today" and the struck-off past days current
export const revalidate = 3600;

export default function CalendarPage() {
  const today = todayInAustin();
  const all = getCalendarItems();
  const months = getCalendarMonths(all, today);
  // only send what the month tabs can reach
  const items = all.filter((item) => months.includes(item.date.slice(0, 7)));

  return (
    <>
      <PageIntro
        note="field notes — what's on"
        title={<span className="hl">Calendar.</span>}
        doodle={<Annotation>pick a day, any day →</Annotation>}
      />
      <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-pretty text-ink-soft">
        Labs, clubs, and events at the center, month by month. Pick anything on
        the calendar for the details and a link to register.
      </p>

      {nextCalendar && (
        <NextCalendarNote name={nextCalendar.name} className="mx-auto mt-8" />
      )}

      <MonthCalendar
        items={items}
        notes={getCalendarNotes()}
        months={months}
        today={today}
      />

      <NoteCard flat className="mt-7 max-w-[760px]">
        <p className="text-[15px]">
          Registration and payment happen on Givebutter. Questions first?{" "}
          <Link href="/contact" className="text-link">
            Get in touch →
          </Link>
        </p>
      </NoteCard>
    </>
  );
}
