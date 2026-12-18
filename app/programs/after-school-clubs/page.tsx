import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NoteCard, PageIntro, SectionHeading } from "@/components/notebook";
import {
  audiences,
  CLUB_SEASON,
  type ClubAudience,
  clubs,
} from "@/lib/data/clubs";
import { splitDescription } from "@/lib/data/classes";
import { getProgram } from "@/lib/data/programs";
import { dateParts, todayInAustin, weekday, weekdayName } from "@/lib/dates";

// after-school groups first, in the order the audiences are listed
const audienceOrder = (meeting: { audience: ClubAudience }) =>
  Object.keys(audiences).indexOf(meeting.audience);

export const metadata: Metadata = {
  alternates: { canonical: "/programs/after-school-clubs" },
  title: "After-School & Homeschool STEM Clubs",
  description:
    "STEM Clubs at Austin STEM Center: Design & Build and Spark & Motion, after school and during the day for homeschoolers. $400 a semester, with a payment plan.",
};

// drop past club dates as the season goes on
export const revalidate = 3600;

const labelClass =
  "font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-soft";

// after-school is blue, homeschool is purple, everywhere a meeting shows up
const audienceStyle: Record<
  ClubAudience,
  { badge: string; top: string; side: string }
> = {
  "after-school": {
    badge: "bg-brand-blue",
    top: "border-t-brand-blue",
    side: "border-l-brand-blue",
  },
  homeschool: {
    badge: "bg-ring-purple",
    top: "border-t-ring-purple",
    side: "border-l-ring-purple",
  },
};

function AudienceBadge({ audience }: { audience: ClubAudience }) {
  return (
    <span
      className={`inline-block rounded-[3px] px-2.5 py-1 font-sans text-[12px] leading-none font-semibold tracking-[0.1em] text-paper uppercase ${audienceStyle[audience].badge}`}
    >
      {audiences[audience].label}
    </span>
  );
}

export default function AfterSchoolClubsPage() {
  const program = getProgram("after-school-clubs")!;
  const today = todayInAustin();

  // upcoming weekly meetings split by audience, in weekday order, for the
  // at-a-glance strip
  const week = (Object.keys(audiences) as ClubAudience[])
    .map((audience) => ({
      audience,
      meetings: clubs
        .flatMap((club) =>
          club.meetings
            .filter(
              (m) => m.audience === audience && m.dates.some((d) => d >= today),
            )
            .map((m) => ({ club, meeting: m })),
        )
        .sort((a, b) => a.meeting.weekday - b.meeting.weekday),
    }))
    .filter((group) => group.meetings.length > 0);

  return (
    <>
      <PageIntro
        note="field notes — our programs"
        title={<span className="hl-green">STEM Clubs.</span>}
      >
        {program.about.map((p, i) => (
          <p
            key={p.slice(0, 32)}
            className={`${i ? "mt-4" : ""} text-[17px] text-ink-soft`}
          >
            {p}
          </p>
        ))}
      </PageIntro>

      <section className="pt-12">
        <NoteCard className="rotate-[0.2deg]">
          <p className="mb-2 font-hand text-[21px] text-brand-blue">
            {CLUB_SEASON} schedule
          </p>
          <SectionHeading>Pick your club.</SectionHeading>
          <p className="mt-3 max-w-[68ch] text-[17px] text-ink-soft">
            Each club group meets once a week for the whole semester, after
            school or during the day for homeschool students. Groups are small,
            so register early to save a spot.
          </p>

          {/* week at a glance */}
          {week.length > 0 && (
            <div className="mt-7 grid grid-cols-2 gap-x-10 gap-y-8 border-t border-ink/20 pt-7 max-lg:grid-cols-1">
              {week.map(({ audience, meetings }) => (
                <div key={audience}>
                  <h3>
                    <AudienceBadge audience={audience} />
                  </h3>
                  <p className="mt-2 text-[15px] italic text-ink-soft">
                    {audiences[audience].who}
                  </p>
                  <ol className="mt-3 grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                    {meetings.map(({ club, meeting }) => (
                      <li
                        key={`${club.slug}-${meeting.audience}-${meeting.dates[0]}`}
                      >
                        <Link
                          href={`#${club.slug}`}
                          className={`block h-full border border-ink/18 border-t-[3px] bg-card px-4 pt-3 pb-3.5 shadow-[2px_3px_0_rgba(56,52,42,0.1)] transition-transform duration-150 hover:-translate-y-0.5 ${audienceStyle[audience].top}`}
                        >
                          <p className={labelClass}>{meeting.day}</p>
                          <p className="mt-1 text-[18px] leading-tight font-bold">
                            {club.name}
                          </p>
                          <p className="mt-2 text-[14.5px] leading-snug text-ink-soft">
                            {meeting.time}
                            <br />
                            {meeting.ages}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}
        </NoteCard>

        <div className="mt-14 grid grid-cols-2 items-start gap-x-10 gap-y-14 max-md:grid-cols-1">
          {clubs.map((club) => (
            <article
              key={club.slug}
              id={club.slug}
              className="mx-auto flex w-full max-w-[440px] flex-col border border-ink/18 bg-card shadow-[2px_3px_0_rgba(56,52,42,0.1)]"
            >
              <Image
                src={club.image}
                alt={`STEM Club: ${club.name} poster`}
                width={880}
                height={880}
                sizes="(max-width: 768px) 100vw, 440px"
                loading="eager"
                className="aspect-square w-full border-b border-ink/18 object-cover"
              />
              <div className="flex flex-1 flex-col px-6 pt-5 pb-6 max-sm:px-4">
                <h3 className="text-[24px] font-bold">{club.name}</h3>
                <p className="mt-2 text-[16px] leading-[1.75]">
                  {club.description}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {club.tools.map((tool) => (
                    <li
                      key={tool}
                      className="rounded-[3px] border border-ink/25 bg-card px-2.5 py-1 text-[13.5px] italic"
                    >
                      {tool}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-1 flex-col space-y-6 border-t border-ink/20 pt-6">
                  {club.meetings.every((m) =>
                    m.dates.every((d) => d < today),
                  ) && (
                    <p className="text-[15px] italic text-ink-soft">
                      New dates are on the way. Get in touch to hear when
                      they&rsquo;re scheduled.
                    </p>
                  )}
                  {[...club.meetings]
                    .sort((a, b) => audienceOrder(a) - audienceOrder(b))
                    .map((meeting) => {
                      const upcoming = meeting.dates.filter((d) => d >= today);
                      // the card already opens with the club's one-line description
                      const write = meeting.description
                        ? splitDescription(meeting.description)
                        : undefined;
                      const text =
                        write?.summary === club.description
                          ? write.rest
                          : meeting.description;
                      return (
                        upcoming.length > 0 && (
                          <div
                            key={`${meeting.audience}-${meeting.dates[0]}`}
                            className={`border-l-[3px] pl-4 ${audienceStyle[meeting.audience].side}`}
                          >
                            <h4>
                              <AudienceBadge audience={meeting.audience} />
                            </h4>
                            {text && (
                              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                                {text}
                              </p>
                            )}
                            <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 text-[15.5px]">
                              <dt className={`${labelClass} pt-[3px]`}>When</dt>
                              <dd className="font-bold">
                                {meeting.day}, {meeting.time}
                              </dd>
                              <dt className={`${labelClass} pt-[3px]`}>Ages</dt>
                              <dd>{meeting.ages.replace(/^Ages /, "")}</dd>
                              <dt className={`${labelClass} pt-[3px]`}>Room</dt>
                              <dd>
                                {meeting.room}, up to {meeting.capacity}{" "}
                                students
                              </dd>
                              <dt className={`${labelClass} pt-[3px]`}>
                                Price
                              </dt>
                              <dd>
                                <span className="font-bold">
                                  {meeting.price}
                                </span>
                                {meeting.priceNote && ` ${meeting.priceNote}`}
                              </dd>
                              <dt className={`${labelClass} pt-[5px]`}>
                                Dates
                              </dt>
                              <dd>
                                <ul className="flex flex-wrap gap-1.5">
                                  {upcoming.map((date) => {
                                    const { month, day } = dateParts(date);
                                    return (
                                      <li
                                        key={date}
                                        className="rounded-[3px] border border-ink/20 bg-card px-2 py-0.5 text-[13.5px]"
                                      >
                                        {month} {day}
                                      </li>
                                    );
                                  })}
                                </ul>
                                {/* a date off the usual day would otherwise read
                                  as just another session on that day */}
                                {upcoming
                                  .filter((d) => weekday(d) !== meeting.weekday)
                                  .map((date) => {
                                    const { month, day } = dateParts(date);
                                    return (
                                      <p
                                        key={date}
                                        className="mt-2 text-[14px] italic text-rust"
                                      >
                                        {month} {day} is a {weekdayName(date)},
                                        not the usual{" "}
                                        {meeting.day.replace(/s$/, "")}.
                                      </p>
                                    );
                                  })}
                              </dd>
                            </dl>
                            {meeting.registerUrl && (
                              <a
                                href={meeting.registerUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-rust mt-4"
                              >
                                Register for {club.name},{" "}
                                {audiences[
                                  meeting.audience
                                ].label.toLowerCase()}{" "}
                                →
                              </a>
                            )}
                          </div>
                        )
                      );
                    })}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-20 grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-start gap-x-12 gap-y-12 max-md:grid-cols-1">
        <NoteCard className="-rotate-[0.3deg]">
          {program.pricing && (
            <>
              <h2 className="text-[15px] font-semibold tracking-[0.08em] uppercase text-ink-soft">
                {program.pricing.heading}
              </h2>
              <div className="mt-2 max-w-[62ch]">
                {program.pricing.rows.map((row) => (
                  <div key={row.option} className="border-b border-ink/20 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                      <h3 className="text-[17px] font-bold">{row.option}</h3>
                      <p className="font-hand text-[23px] text-rust">
                        {row.price}
                      </p>
                    </div>
                    <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
                      {row.description}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          <h2 className="mt-10 text-[15px] font-semibold tracking-[0.08em] uppercase text-ink-soft">
            {program.experienceHeading}
          </h2>
          <ul className="mt-3 max-w-[62ch] list-disc pl-5 text-[16px] leading-[1.9]">
            {program.experience.map((item) => (
              <li key={item.slice(0, 32)}>{item}</li>
            ))}
          </ul>
        </NoteCard>

        <div className="tape relative max-w-[380px] -rotate-[0.7deg] border border-ink/18 bg-card px-6 pt-6 pb-5 shadow-[3px_4px_0_rgba(56,52,42,0.12)] max-md:mx-auto">
          <h3 className="text-[19px] font-bold">{program.inquiry}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            Register above for the club group you want. Registration and payment
            happen on Sawyer, where you can pay in full or in five payments. Not
            sure which club fits? We&rsquo;re happy to help.
          </p>
          <Link href="/contact" className="btn btn-blue mt-4">
            Get in touch →
          </Link>
        </div>
      </div>
    </>
  );
}
