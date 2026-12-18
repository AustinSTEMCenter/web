import type { Metadata } from "next";
import Link from "next/link";
import { NoteCard, SectionHeading } from "@/components/notebook";
import { ProgramPage } from "@/components/program-page";
import {
  type ClassOffering,
  classAnchor,
  classes,
  splitDescription,
} from "@/lib/data/classes";
import { getProgram } from "@/lib/data/programs";
import { dateParts, todayInAustin } from "@/lib/dates";

export const metadata: Metadata = {
  alternates: { canonical: "/programs/classes" },
  title: "Hands-On STEM Classes for Kids & Teens",
  description:
    "Beginner classes in welding, 3D printing, wood fabrication, laser cutting, and tool use at the Austin STEM Center, for ages 8–12 and 13–18. From $45.",
};

// drop classes from the list once they've happened
export const revalidate = 3600;

const labelClass =
  "font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-soft";

function AgeVersion({
  offering,
  today,
  wide,
}: {
  offering: ClassOffering;
  today: string;
  /** the class's only version: details and dates side by side on wide screens */
  wide: boolean;
}) {
  const upcoming = offering.sessions.filter((s) => s.date >= today);
  const { summary, rest } = splitDescription(offering.description);
  return (
    <div
      className={`border-l-[3px] border-l-brand-blue pl-4 ${wide ? "lg:grid lg:grid-cols-2 lg:gap-x-10" : ""}`}
    >
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h4 className="inline-block rounded-[3px] bg-brand-blue px-2.5 py-1 font-sans text-[12px] leading-none font-semibold tracking-[0.1em] text-paper uppercase">
            {offering.ages}
          </h4>
          <p className="font-hand text-[23px] text-rust">{offering.price}</p>
        </div>
        <p className="mt-2 text-[14.5px] italic text-ink-soft">
          {offering.length}
          {offering.room && <> · {offering.room}</>} · up to {offering.capacity}{" "}
          students
        </p>
        <p className="mt-2 text-[15.5px] leading-relaxed">{summary}</p>
        {rest && (
          <details className="mt-1.5">
            <summary className="cursor-pointer font-sans text-[13px] font-semibold text-brand-blue marker:text-ink-soft">
              More about this class
            </summary>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
              {rest}
            </p>
          </details>
        )}
      </div>
      <div className={wide ? "lg:-mt-0.5" : ""}>
        <p className={`mt-4 ${labelClass} ${wide ? "lg:mt-0" : ""}`}>
          Pick a date to register
        </p>
        <ul className="mt-2 space-y-1.5">
          {upcoming.map((session) => {
            const { weekday, month, day } = dateParts(session.date);
            const label = (
              <>
                <span className="w-[88px] shrink-0 font-bold tabular-nums max-sm:w-[76px]">
                  {weekday} {month} {day}
                </span>
                <span className="text-ink-soft">{session.time}</span>
                {session.homeschool && (
                  <span className="rounded-[3px] bg-ring-purple px-1.5 py-0.5 font-sans text-[10.5px] leading-none font-semibold tracking-[0.08em] text-paper uppercase">
                    Homeschool
                  </span>
                )}
              </>
            );
            const row =
              "flex flex-wrap items-center gap-x-3 gap-y-1 border border-ink/18 bg-card px-3 py-2 text-[14.5px] max-sm:gap-x-2 max-sm:px-2.5 max-sm:text-[14px]";
            return (
              <li key={session.date}>
                {session.registerUrl ? (
                  <a
                    href={session.registerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Register for ${offering.name}, ${offering.ages}, ${weekday} ${month} ${day}, ${session.time}${session.homeschool ? ", homeschool" : ""} (opens Sawyer in a new tab)`}
                    className={`${row} transition-[translate,box-shadow] duration-100 hover:-translate-y-px hover:shadow-[2px_2px_0_rgba(56,52,42,0.25)]`}
                  >
                    {label}
                    <span className="ml-auto font-sans text-[13px] font-semibold text-rust">
                      Register →
                    </span>
                  </a>
                ) : (
                  <div className={row}>
                    {label}
                    <span className="ml-auto font-hand text-[18px] text-ink-soft">
                      registration opens soon
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default function ClassesPage() {
  const today = todayInAustin();

  // each class name with its age versions that still have dates coming up,
  // in data order
  const groups: { name: string; versions: ClassOffering[] }[] = [];
  for (const offering of classes) {
    if (!offering.sessions.some((s) => s.date >= today)) continue;
    const group = groups.find((g) => g.name === offering.name);
    if (group) group.versions.push(offering);
    else groups.push({ name: offering.name, versions: [offering] });
  }

  return (
    <ProgramPage program={getProgram("classes")!}>
      <section id="upcoming" className="mt-16">
        <SectionHeading>Upcoming classes.</SectionHeading>
        {groups.length > 0 ? (
          <>
            <nav aria-label="Classes" className="mt-5 flex flex-wrap gap-2">
              {groups.map((g) => (
                <Link
                  key={g.name}
                  href={`#${classAnchor(g.name)}`}
                  className="rounded-[3px] border border-ink/25 bg-card px-3 py-1.5 text-[14.5px] hover:border-ink"
                >
                  {g.name.replace(/^Intro to /, "")}
                </Link>
              ))}
            </nav>
            <div className="mt-8 space-y-10">
              {groups.map((g) => (
                <article
                  key={g.name}
                  id={classAnchor(g.name)}
                  className="scroll-mt-24 border border-ink/18 bg-card px-6 pt-5 pb-6 shadow-[2px_3px_0_rgba(56,52,42,0.1)] max-sm:px-4"
                >
                  <h3 className="text-[22px] font-bold">{g.name}</h3>
                  <div
                    className={`mt-5 grid gap-x-10 gap-y-10 ${g.versions.length > 1 ? "grid-cols-2 max-lg:grid-cols-1" : "grid-cols-1"}`}
                  >
                    {g.versions.map((offering) => (
                      <AgeVersion
                        key={offering.slug}
                        offering={offering}
                        today={today}
                        wide={g.versions.length === 1}
                      />
                    ))}
                  </div>
                </article>
              ))}
            </div>
            <NoteCard flat className="mt-8 max-w-[760px]">
              <p className="text-[15px]">
                Each date is a separate class. Registration and payment happen
                on Sawyer. Questions first?{" "}
                <Link href="/contact" className="text-link">
                  Get in touch →
                </Link>
              </p>
            </NoteCard>
          </>
        ) : (
          <NoteCard flat className="mt-5 max-w-[760px]">
            <p className="text-[17px] text-ink-soft">
              New classes are on the way. Get in touch and we&rsquo;ll let you
              know when the next ones are scheduled.
            </p>
          </NoteCard>
        )}
      </section>
    </ProgramPage>
  );
}
