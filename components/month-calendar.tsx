"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type {
  CalendarItem,
  CalendarKind,
  CalendarWeekNote,
} from "@/lib/calendar";
import type { ClubAudience } from "@/lib/data/clubs";
import {
  addDays,
  dateParts,
  daysInMonth,
  longDate,
  monthName,
  shiftMonth,
  todayInAustin,
  weekday,
} from "@/lib/dates";

/** below this the grid shrinks to name blocks and the day-by-day list takes over */
const COMPACT = "(max-width: 960px)";

type ProgramFilter = "all" | CalendarKind;
type AudienceFilter = "all" | ClubAudience;
type MarkerKind = "class" | ClubAudience | "event";

const markerKind = (item: CalendarItem): MarkerKind =>
  item.kind === "club" ? (item.audience ?? "after-school") : item.kind;

const KINDS: Record<MarkerKind, { label: string; long: string }> = {
  class: { label: "Class", long: "Class" },
  "after-school": { label: "After-school", long: "Club · after-school" },
  homeschool: { label: "Homeschool", long: "Club · homeschool" },
  event: { label: "Event", long: "Event" },
};

const PROGRAM_FILTERS: {
  value: ProgramFilter;
  label: string;
  marker?: MarkerKind;
}[] = [
  { value: "all", label: "Everything" },
  { value: "class", label: "Classes", marker: "class" },
  { value: "club", label: "STEM Clubs", marker: "after-school" },
  { value: "event", label: "Events", marker: "event" },
];

const AUDIENCE_FILTERS: {
  value: AudienceFilter;
  label: string;
  marker?: MarkerKind;
}[] = [
  { value: "all", label: "Everyone" },
  { value: "after-school", label: "After-school", marker: "after-school" },
  { value: "homeschool", label: "Homeschool", marker: "homeschool" },
];

/** handwritten notes about a homeschool item are purple, like its marker */
const noteColor = (item: CalendarItem) =>
  item.audience === "homeschool" ? "text-ring-purple" : "text-brand-blue";

/** "2026-12-03" → "Dec 3" */
const shortDate = (date: string) => {
  const { month, day } = dateParts(date);
  return `${month} ${day}`;
};

/** days the day-by-day list shows at once */
const AGENDA_DAYS = 7;

/** the date never "changes" mid-visit as far as React is concerned */
const subscribeNever = () => () => {};

const cx = (...classes: (string | false | undefined)[]) =>
  classes.filter(Boolean).join(" ");

/* ------------------------------------------------------------ small parts */

/** shape marker: one per program, filled vs hollow for the two club audiences */
function Marker({
  kind,
  className = "size-[9px]",
}: {
  kind: MarkerKind;
  className?: string;
}) {
  const shape = {
    class: "bg-brand-blue",
    "after-school": "rounded-full bg-ring-teal",
    homeschool: "rounded-full border-[2.5px] border-ring-purple bg-card",
    event: "rotate-45 scale-90 bg-gold",
  }[kind];
  return (
    <span
      aria-hidden
      className={`inline-block flex-none ${shape} ${className}`}
    />
  );
}

/** hand-drawn circle around today's date */
function TodayRing({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 44 36"
      aria-hidden
      focusable="false"
      className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[52%] overflow-visible ${className}`}
    >
      <path
        d="M25 4C13 2 4 9 4 18c0 9 9 15 19 14 10-1 18-7 17-16C39 8 31 3 18 6"
        className="fill-none stroke-rust stroke-2 [stroke-linecap:round]"
      />
    </svg>
  );
}

/** day number, struck off in pencil once it has passed */
function DayNumber({
  day,
  struck,
  className = "",
}: {
  day: number;
  struck: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cx(
        "relative leading-none",
        struck
          ? "font-normal text-ink-soft after:absolute after:inset-x-[-5px] after:top-1/2 after:h-[1.5px] after:-rotate-[24deg] after:bg-ink/55"
          : "font-bold",
        className,
      )}
    >
      {day}
    </span>
  );
}

function DateBlock({
  date,
  past = false,
  compact = false,
}: {
  date: string;
  past?: boolean;
  compact?: boolean;
}) {
  const { weekday: wd, month, day } = dateParts(date);
  const label = "font-sans text-[10.5px] font-bold tracking-[0.12em] uppercase";
  return (
    // a tear-off desk calendar page: weekday band, day, month
    <time
      dateTime={date}
      className={cx(
        "flex flex-col self-start border border-ink/25 bg-card text-center shadow-[2px_2px_0_rgba(56,52,42,0.12)]",
        compact ? "w-[52px]" : "w-[58px]",
      )}
    >
      <span
        className={cx(
          label,
          "pt-[3px] pb-0.5 text-white",
          past ? "bg-ink-soft" : "bg-rust",
        )}
      >
        {wd}
      </span>
      <span
        className={cx(
          "pt-[3px] leading-[1.15] font-bold",
          compact ? "text-[26px]" : "text-[28px]",
        )}
      >
        {day}
      </span>
      <span className={cx(label, "pb-[5px] text-ink-soft")}>{month}</span>
    </time>
  );
}

function FilterChip({
  name,
  checked,
  onSelect,
  children,
}: {
  name: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <label className="group relative inline-flex cursor-pointer">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        className="peer absolute inset-0 m-0 cursor-pointer opacity-0"
      />
      <span className="inline-flex min-h-9 items-center gap-[7px] rounded-[3px] border-[1.5px] border-ink/28 bg-card px-2.5 py-[5px] text-[14.5px] leading-[1.3] text-ink-soft group-hover:border-ink/60 peer-checked:border-ink peer-checked:bg-gold/30 peer-checked:font-semibold peer-checked:text-ink peer-checked:shadow-[2px_2px_0_rgba(56,52,42,0.65)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-blue">
        {children}
      </span>
    </label>
  );
}

const CHIP_COLORS: Record<MarkerKind, string> = {
  class:
    "border-l-brand-blue bg-brand-blue/13 hover:shadow-[2px_2px_0_rgba(56,52,42,0.4)]",
  "after-school":
    "border-l-ring-teal bg-ring-teal/17 hover:shadow-[2px_2px_0_rgba(56,52,42,0.4)]",
  homeschool:
    "border-l-ring-purple bg-card shadow-[inset_0_0_0_1.5px_#8e5283] hover:shadow-[inset_0_0_0_1.5px_#8e5283,2px_2px_0_rgba(56,52,42,0.4)]",
  event: "border-l-gold bg-gold/26 hover:shadow-[2px_2px_0_rgba(56,52,42,0.4)]",
};

/* ------------------------------------------------------------- the detail */

function Detail({
  item,
  today,
  labelsDialog = true,
}: {
  item: CalendarItem;
  today: string;
  /** false when several items share the sheet and a day heading labels it */
  labelsDialog?: boolean;
}) {
  const kind = markerKind(item);
  const facts: [string, string][] = [];
  if (item.time) facts.push(["Time", item.time]);
  if (item.room) facts.push(["Room", item.room]);
  if (item.ages) facts.push(["Ages", item.ages.replace(/^Ages /, "")]);

  let cta: ReactNode;
  const soon = "font-hand text-[21px] leading-[1.1] text-ink-soft";
  if (item.date < today) {
    cta = <p className={soon}>this one&rsquo;s already happened</p>;
  } else if (item.registerUrl) {
    cta = (
      <a
        href={item.registerUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-rust"
      >
        Register →
      </a>
    );
  } else if (item.link) {
    cta = (
      <Link href={item.link.href} className="btn btn-blue">
        {item.link.label}
      </Link>
    );
  } else {
    cta = <p className={soon}>registration opens soon</p>;
  }

  return (
    <>
      <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-4 pr-[26px]">
        <DateBlock date={item.date} past={item.date < today} />
        <div>
          <p className="flex items-center gap-1.5 font-sans text-[10.5px] leading-[1.4] font-bold tracking-[0.1em] uppercase text-ink-soft">
            <Marker kind={kind} />
            {KINDS[kind].long}
          </p>
          <h3
            id={labelsDialog ? "calendar-detail-title" : undefined}
            className="mt-[3px] text-[20px] leading-[1.2] font-bold text-balance"
          >
            {item.name}
          </h3>
        </div>
      </div>
      <p className="mt-3.5 text-[14.5px] italic text-ink-soft">
        {[longDate(item.date), item.group].filter(Boolean).join(" · ")}
      </p>
      {item.note && (
        <p
          className={`mt-1 font-hand text-[20px] leading-[1.15] ${noteColor(item)}`}
        >
          {item.note}
        </p>
      )}
      {(facts.length > 0 || item.price) && (
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-y border-ink/18 py-3">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="font-sans text-[10.5px] leading-[1.4] font-semibold tracking-[0.12em] uppercase text-ink-soft">
                {term}
              </dt>
              <dd className="text-[15.5px] leading-[1.3] font-semibold">
                {value}
              </dd>
            </div>
          ))}
          {item.price && (
            <div>
              <dt className="font-sans text-[10.5px] leading-[1.4] font-semibold tracking-[0.12em] uppercase text-ink-soft">
                Price
              </dt>
              <dd className="font-hand text-[25px] leading-[0.95] text-rust">
                {item.price}
                {item.priceNote && (
                  <small className="mt-[3px] block font-serif text-[13px] leading-[1.25] italic text-ink-soft">
                    {item.priceNote}
                  </small>
                )}
              </dd>
            </div>
          )}
        </dl>
      )}
      <p className="mt-3 text-[15.5px] leading-[1.6] text-pretty">
        {item.description}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-[18px] gap-y-3">
        {cta}
        {item.more && (
          <Link href={item.more.href} className="text-link">
            {item.more.label}
          </Link>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------ the calendar */

export function MonthCalendar({
  items,
  notes,
  months,
  today: serverToday,
}: {
  items: CalendarItem[];
  notes: CalendarWeekNote[];
  /** "YYYY-MM", in order */
  months: string[];
  /** "YYYY-MM-DD", Austin local time */
  today: string;
}) {
  // the page is cached for up to an hour (and served stale once after that),
  // so the browser's own Austin date wins once hydrated
  const today = useSyncExternalStore(
    subscribeNever,
    todayInAustin,
    () => serverToday,
  );
  // open on the month of the next thing on the calendar, so a month with
  // nothing left in it doesn't greet visitors with an empty grid
  const monthFor = (date: string) => {
    const next = items.reduce<string | undefined>(
      (soonest, item) =>
        item.date >= date && (!soonest || item.date < soonest)
          ? item.date
          : soonest,
      undefined,
    );
    for (const m of [next?.slice(0, 7), date.slice(0, 7)])
      if (m && months.includes(m)) return m;
    return months[0];
  };
  const [month, setMonth] = useState(() => monthFor(today));
  const [program, setProgram] = useState<ProgramFilter>("all");
  const [audience, setAudience] = useState<AudienceFilter>("all");
  // the note's items: one chip's, or (tapping a day in the compact grid) the day's
  const [open, setOpen] = useState<{ ids: string[]; modal: boolean } | null>(
    null,
  );
  // day by day: a 7-day window, paged a week at a time
  const firstDay = `${months[0]}-01`;
  const lastDay = addDays(`${shiftMonth(months.at(-1)!, 1)}-01`, -1);
  const windowStartFor = (m: string) =>
    m === today.slice(0, 7) ? today : `${m}-01`;
  const [agendaStart, setAgendaStart] = useState(() => windowStartFor(month));
  // a stale page hydrates with the server's date, then learns the real one:
  // start over from the real today
  const [startedOn, setStartedOn] = useState(today);
  if (startedOn !== today) {
    setStartedOn(today);
    setOpen(null);
    setMonth(monthFor(today));
    setAgendaStart(windowStartFor(monthFor(today)));
  }
  // bumped on each page turn, so the list scrolls back to its top
  const [pagedAt, setPagedAt] = useState(0);

  const wrapRef = useRef<HTMLDivElement>(null);
  const agendaHeadingRef = useRef<HTMLHeadingElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const refocusRef = useRef(false);

  const closeDetail = useCallback((refocus = true) => {
    refocusRef.current = refocus;
    setOpen(null);
  }, []);

  const openDetail = (ids: string[], trigger: HTMLElement) => {
    if (open?.ids.join() === ids.join()) return closeDetail();
    triggerRef.current = trigger;
    setOpen({ ids, modal: window.matchMedia(COMPACT).matches });
  };

  // show the note beside the day (desktop) or as a bottom sheet (compact)
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialog.open) dialog.close();
    if (!open) {
      const trigger = triggerRef.current;
      if (refocusRef.current && trigger?.isConnected)
        trigger.focus({ preventScroll: true });
      return;
    }
    if (open.modal) {
      dialog.style.left = dialog.style.top = "";
      dialog.showModal();
      return;
    }
    // place it before show(), which focuses (and scrolls to) the close button
    const place = () => {
      const wrap = wrapRef.current!.getBoundingClientRect();
      const cell = (triggerRef.current?.closest("td") ??
        triggerRef.current)!.getBoundingClientRect();
      const width = dialog.offsetWidth || 344;
      const gap = 10;
      // stick it to the right of the day, flipping left when it would run off the sheet
      let left = cell.right - wrap.left + gap;
      if (left + width > wrap.width) left = cell.left - wrap.left - width - gap;
      if (left < 0) left = Math.max(0, (wrap.width - width) / 2);
      const top = Math.max(
        0,
        Math.min(
          cell.top - wrap.top - 8,
          wrap.height - dialog.offsetHeight + 30,
        ),
      );
      dialog.style.left = `${left}px`;
      dialog.style.top = `${top}px`;
    };
    place();
    dialog.show();
    place();
    closeRef.current?.focus({ preventScroll: true });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dialog.scrollIntoView({
      block: "nearest",
      behavior: calm ? "auto" : "smooth",
    });
  }, [open]);

  // desktop note: Escape or a click anywhere off it closes it
  useEffect(() => {
    if (!open || open.modal) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" &&
      closeDetail(!!dialogRef.current?.contains(document.activeElement));
    // close on the press's release, so a touch that turns into a scroll
    // (pointercancel, no pointerup) leaves it open; iOS doesn't send taps on
    // plain page content to a document click listener
    const outside = (e: PointerEvent) => {
      const target = e.target as Element;
      return (
        !dialogRef.current?.contains(target) && !target.closest("[data-item]")
      );
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) =>
      (pressedOutside = e.button === 0 && outside(e));
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) closeDetail(false);
      pressedOutside = false;
    };
    const onCancel = () => (pressedOutside = false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onCancel);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onCancel);
    };
  }, [open, closeDetail]);

  // the note's mode depends on the layout, so close it when the layout flips
  useEffect(() => {
    const query = window.matchMedia(COMPACT);
    const onChange = () => closeDetail(false);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [closeDetail]);

  const filterBy = <T,>(set: (value: T) => void, value: T) => {
    closeDetail(false);
    set(value);
  };

  const goTo = (next: string) => {
    closeDetail(false);
    setMonth(next);
    setAgendaStart(windowStartFor(next));
  };

  // page the day-by-day list a week at a time (staying in step with where it
  // started); the grid follows to the month the window starts in
  const pageAgenda = (by: number) => {
    const start = addDays(agendaStart, by * AGENDA_DAYS);
    closeDetail(false);
    setAgendaStart(start);
    setMonth((start < firstDay ? firstDay : start).slice(0, 7));
    setPagedAt((n) => n + 1);
  };

  const matches = (item: CalendarItem) =>
    (program === "all" || item.kind === program) &&
    (audience === "all" ||
      item.audience === audience ||
      // classes and events with no audience are open to everyone
      (item.kind !== "club" && item.audience === undefined));
  const shown = items.filter(
    (item) => item.date.startsWith(month) && matches(item),
  );
  const noteShows = (note: CalendarWeekNote) =>
    !note.kind || program === "all" || program === note.kind;
  const openItems = open
    ? items.filter((item) => open.ids.includes(item.id))
    : [];

  const index = months.indexOf(month);
  const thisYear = today.slice(0, 4);
  const monthLabel = (m: string) => `${monthName(m)} ${m.slice(0, 4)}`;
  const filtered = program !== "all" || audience !== "all";

  // grid: leading blanks, the month's days, trailing blanks
  const offset = weekday(`${month}-01`);
  const monthDays = daysInMonth(month);
  const cells = Array.from(
    { length: Math.ceil((offset + monthDays) / 7) * 7 },
    (_, i) => {
      const day = i - offset + 1;
      return day >= 1 && day <= monthDays
        ? `${month}-${String(day).padStart(2, "0")}`
        : null;
    },
  );
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) =>
    cells.slice(w * 7, w * 7 + 7),
  );

  // paging back can step before the first month the page has: show from there
  const agendaFrom = agendaStart < firstDay ? firstDay : agendaStart;
  const agendaEnd = addDays(agendaStart, AGENDA_DAYS - 1);
  const inWindow = (date: string) => date >= agendaFrom && date <= agendaEnd;
  const agendaItems = items.filter(
    (item) => inWindow(item.date) && matches(item),
  );
  const agendaRows = [
    ...[...new Set(agendaItems.map((item) => item.date))].map((date) => ({
      date,
      note: undefined,
    })),
    // one row per run of days (its first piece), even when split across weeks
    ...notes
      .filter(
        (n) =>
          n.start === n.from &&
          n.from <= agendaEnd &&
          n.to >= agendaFrom &&
          noteShows(n),
      )
      .map((note) => ({ date: note.start, note })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  // after paging: back to the list's top, focus on its heading
  useEffect(() => {
    if (!pagedAt) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("day-by-day")?.scrollIntoView({
      behavior: calm ? "auto" : "smooth",
      block: "start",
    });
    agendaHeadingRef.current?.focus({ preventScroll: true });
  }, [pagedAt]);

  return (
    <>
      <div ref={wrapRef} className="relative mt-9 max-sm:mt-[34px]">
        <section
          aria-labelledby="calendar-title"
          className="relative border border-ink/18 bg-card px-6 pt-[26px] pb-[18px] shadow-[4px_5px_0_rgba(56,52,42,0.12)] before:absolute before:-top-3 before:left-[11%] before:h-6 before:w-24 before:rotate-[-3deg] before:border before:border-ink/8 before:bg-gold/40 after:absolute after:-top-3 after:right-[11%] after:h-6 after:w-24 after:rotate-2 after:border after:border-ink/8 after:bg-gold/40 min-[961px]:max-[1099px]:px-3.5 max-[960px]:px-3 max-[960px]:pt-[22px] max-[960px]:pb-3.5 max-sm:px-2 max-sm:pt-5 max-sm:pb-3 max-sm:before:left-[6%] max-sm:before:h-[22px] max-sm:before:w-[72px] max-sm:after:right-[6%] max-sm:after:h-[22px] max-sm:after:w-[72px]"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2.5 border-b-2 border-ink pb-3 max-[960px]:items-center max-sm:px-1">
            <h2
              id="calendar-title"
              className="text-[clamp(28px,3.6vw,40px)] leading-[1.05] font-bold tracking-[-0.01em]"
            >
              {monthName(month)}{" "}
              <span className="font-normal italic text-ink-soft">
                {month.slice(0, 4)}
              </span>
            </h2>
            <div className="flex items-center gap-5 max-[960px]:basis-full max-[960px]:justify-between">
              <div
                role="group"
                aria-label="Jump to a month"
                className="flex flex-wrap items-baseline gap-1 text-[15px] italic max-sm:gap-0"
              >
                {months.map((m) => {
                  const current = m === month;
                  return (
                    <button
                      key={m}
                      type="button"
                      aria-label={monthLabel(m)}
                      aria-current={current ? "true" : undefined}
                      onClick={() => goTo(m)}
                      className={cx(
                        "cursor-pointer rounded-[2px] px-[7px] py-1.5",
                        current
                          ? "bg-[linear-gradient(transparent_62%,rgba(221,177,58,0.65)_62%)] bg-size-[calc(100%-8px)_calc(100%-5px)] bg-position-[50%_0] bg-no-repeat font-bold not-italic"
                          : "underline decoration-brand-blue/50 underline-offset-[3px] hover:decoration-rust/70",
                      )}
                    >
                      {monthName(m, true)}
                      {m.slice(0, 4) !== thisYear && ` ’${m.slice(2, 4)}`}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                {[
                  { by: -1, dir: "Previous", glyph: "←" },
                  { by: 1, dir: "Next", glyph: "→" },
                ].map(({ by, dir, glyph }) => {
                  const target = months[index + by];
                  return (
                    <button
                      key={dir}
                      type="button"
                      aria-disabled={!target || undefined}
                      onClick={() => target && goTo(target)}
                      aria-label={
                        target
                          ? `${dir} month, ${monthLabel(target)}`
                          : `${dir} month (none scheduled)`
                      }
                      className="grid size-[38px] place-items-center rounded-[3px] border-[1.5px] border-ink bg-card text-[18px] leading-none shadow-[2px_2px_0_rgba(56,52,42,0.65)] transition-[transform,box-shadow] duration-100 cursor-pointer not-aria-disabled:active:translate-x-[2px] not-aria-disabled:active:translate-y-[2px] not-aria-disabled:active:shadow-none aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:shadow-none"
                    >
                      <span aria-hidden>{glyph}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* filters: in the sheet, between the month and the grid they change */}
          <div className="flex flex-wrap gap-x-7 gap-y-3 border-b-[1.5px] border-dashed border-ink/25 pt-3.5 pb-3.5 max-sm:px-1">
            <div
              role="radiogroup"
              aria-labelledby="filter-program"
              className="flex min-w-0 flex-wrap items-center gap-2"
            >
              <span
                id="filter-program"
                className="mr-0.5 font-hand text-[21px] leading-none text-brand-blue"
              >
                show
              </span>
              {PROGRAM_FILTERS.map(({ value, label, marker }) => (
                <FilterChip
                  key={value}
                  name="program"
                  checked={program === value}
                  onSelect={() => filterBy(setProgram, value)}
                >
                  {marker && <Marker kind={marker} />}
                  {label}
                </FilterChip>
              ))}
            </div>
            <div
              role="radiogroup"
              aria-labelledby="filter-audience"
              aria-describedby="filter-hint"
              className="flex min-w-0 flex-wrap items-center gap-2"
            >
              <span
                id="filter-audience"
                className="mr-0.5 font-hand text-[21px] leading-none text-brand-blue"
              >
                times for
              </span>
              {AUDIENCE_FILTERS.map(({ value, label, marker }) => (
                <FilterChip
                  key={value}
                  name="audience"
                  checked={audience === value}
                  onSelect={() => filterBy(setAudience, value)}
                >
                  {marker && <Marker kind={marker} />}
                  {label}
                </FilterChip>
              ))}
            </div>
            <p
              id="filter-hint"
              className="basis-full text-[13.5px] italic text-ink-soft max-sm:hidden"
            >
              Clubs meet once a week, after school or during the day for
              homeschoolers. Classes and events are open to everyone, with
              daytime homeschool classes on Wednesdays.
            </p>
          </div>

          <table
            aria-labelledby="calendar-title"
            className="mt-3 w-full table-fixed border-collapse"
          >
            <thead>
              <tr>
                {[
                  "Sunday",
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                ].map((day) => (
                  <th
                    key={day}
                    scope="col"
                    className="pb-[7px] pl-2 text-left font-sans text-[11px] leading-[1.2] font-semibold tracking-[0.12em] uppercase text-ink-soft max-[960px]:pb-1.5 max-[960px]:pl-0 max-[960px]:text-center max-[960px]:text-[10.5px] max-[960px]:tracking-[0.06em]"
                  >
                    <abbr title={day} className="no-underline">
                      {day.slice(0, 3)}
                    </abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, w) => (
                <tr key={w}>
                  {week.map((date, d) => {
                    if (!date) {
                      return (
                        <td
                          key={d}
                          className="border border-ink/17 bg-[repeating-linear-gradient(-45deg,transparent_0_7px,rgba(56,52,42,0.055)_7px_8px)]"
                        />
                      );
                    }
                    const dayItems = shown.filter((item) => item.date === date);
                    const isToday = date === today;
                    const isPast = date < today;
                    const note = notes.find(
                      (n) => n.start === date && noteShows(n),
                    );
                    const count =
                      dayItems.length === 1
                        ? "1 thing on"
                        : `${dayItems.length} things on`;
                    return (
                      <td
                        key={d}
                        className={cx(
                          "relative h-[118px] border border-ink/17 px-1.5 pt-1.5 pb-2 align-top min-[961px]:max-[1099px]:px-1 max-[960px]:h-14 max-[960px]:px-0 max-[960px]:pb-1 max-[960px]:text-center",
                          isToday
                            ? "bg-gold/11"
                            : (d === 0 || d === 6) && "bg-brand-blue/[0.035]",
                        )}
                      >
                        <div className="mb-[5px] flex min-h-6 items-center gap-2.5 max-[960px]:mb-1 max-[960px]:justify-center">
                          <span className="relative inline-grid h-6 min-w-6 place-items-center">
                            {isToday && (
                              <TodayRing className="h-[34px] w-[42px] max-[960px]:h-[29px] max-[960px]:w-9" />
                            )}
                            <DayNumber
                              day={Number(date.slice(8))}
                              struck={isPast}
                              className="text-base max-[960px]:text-[15px]"
                            />
                          </span>
                          <span className="sr-only">
                            {longDate(date)}
                            {isToday && ", today"}
                          </span>
                          {isToday && (
                            <span
                              aria-hidden
                              className="-rotate-3 font-hand text-[19px] leading-none text-rust max-[960px]:hidden"
                            >
                              today
                            </span>
                          )}
                        </div>
                        {note && (
                          <span
                            style={{ width: `calc(100% * ${note.span})` }}
                            className={cx(
                              "pointer-events-none absolute top-[46px] left-0 z-[1] -rotate-[1.5deg] px-1 text-center font-hand leading-[1.05] text-balance text-rust opacity-85 max-[960px]:hidden",
                              // a one-day piece has a single cell to wrap in
                              note.span === 1
                                ? "text-[22px] min-[961px]:max-[1099px]:text-[20px]"
                                : "text-[26px] min-[961px]:max-[1099px]:text-[23px]",
                            )}
                          >
                            {note.text}
                          </span>
                        )}
                        {dayItems.length > 0 && (
                          <>
                            <ul className="space-y-[5px] max-[960px]:hidden">
                              {dayItems.map((item) => {
                                const kind = markerKind(item);
                                const expanded =
                                  open?.ids.includes(item.id) ?? false;
                                return (
                                  <li key={item.id}>
                                    <button
                                      type="button"
                                      data-item
                                      aria-haspopup="dialog"
                                      aria-expanded={expanded}
                                      aria-label={`${KINDS[kind].long}: ${item.name}, ${item.time ?? "time to be announced"}, ${longDate(item.date)}${item.chipNote ? ` (${item.chipNote})` : ""}. Show details.`}
                                      onClick={(e) =>
                                        openDetail([item.id], e.currentTarget)
                                      }
                                      className={cx(
                                        "block w-full cursor-pointer rounded-[2px] border-l-4 px-[7px] pt-[5px] pb-1.5 text-left leading-[1.2] text-ink transition-[translate,box-shadow,opacity] duration-100 hover:-translate-x-px hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink aria-expanded:outline-2 aria-expanded:outline-offset-1 aria-expanded:outline-ink min-[961px]:max-[1099px]:px-[5px]",
                                        CHIP_COLORS[kind],
                                        isPast &&
                                          "opacity-50 hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100",
                                      )}
                                    >
                                      <span className="flex items-center gap-[5px] font-sans text-[9.5px] leading-[1.3] font-bold tracking-[0.06em] whitespace-nowrap uppercase text-ink-soft min-[961px]:max-[1099px]:gap-1 min-[961px]:max-[1099px]:text-[9px] min-[961px]:max-[1099px]:tracking-[0.03em]">
                                        <Marker
                                          kind={kind}
                                          className={cx(
                                            "size-[7px]",
                                            kind === "homeschool" && "border-2",
                                          )}
                                        />
                                        {KINDS[kind].label}
                                      </span>
                                      <span className="mt-0.5 block text-[13.5px] font-bold min-[961px]:max-[1099px]:text-[13px]">
                                        {item.shortName}
                                      </span>
                                      <span className="mt-px block text-[12px] italic text-ink-soft min-[961px]:max-[1099px]:text-[11.5px]">
                                        {item.time ?? "time TBD"}
                                      </span>
                                      {item.chipNote &&
                                        (item.kind === "class" &&
                                        item.audience === "homeschool" ? (
                                          <span className="mt-1 inline-block rounded-[2px] bg-ring-purple px-1 py-[3px] font-sans text-[10px] leading-none font-semibold tracking-[0.06em] text-paper uppercase">
                                            {item.chipNote}
                                          </span>
                                        ) : (
                                          <span
                                            className={`mt-px block font-hand text-[16px] leading-[1.05] ${noteColor(item)}`}
                                          >
                                            {item.chipNote}
                                          </span>
                                        ))}
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                            <ul
                              aria-hidden
                              className="hidden space-y-[3px] px-[3px] max-[960px]:block"
                            >
                              {dayItems.map((item) => (
                                <li
                                  key={item.id}
                                  className={cx(
                                    "truncate rounded-[2px] border-l-[3px] py-px pr-0.5 pl-[3px] text-left text-[11px] leading-[1.3] font-bold max-sm:text-[10px]",
                                    CHIP_COLORS[markerKind(item)],
                                    isPast && "opacity-50",
                                  )}
                                >
                                  {item.shortName}
                                </li>
                              ))}
                            </ul>
                            <button
                              type="button"
                              aria-haspopup="dialog"
                              onClick={(e) =>
                                openDetail(
                                  dayItems.map((item) => item.id),
                                  e.currentTarget,
                                )
                              }
                              aria-label={`${longDate(date)}: ${count}. Show details.`}
                              className="absolute inset-0 hidden w-full cursor-pointer focus-visible:outline-offset-[-3px] active:bg-gold/25 max-[960px]:block"
                            />
                          </>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          {shown.length === 0 && (
            <p className="mt-4 text-center font-hand text-[23px] leading-[1.2] text-ink-soft">
              {filtered
                ? `nothing penciled in for ${monthName(month)} with these filters — try another month`
                : `nothing penciled in for ${monthName(month)} yet`}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 max-[960px]:flex-col max-[960px]:items-start max-sm:px-1">
            <ul
              aria-label="Key"
              className="flex flex-wrap items-center gap-x-[18px] gap-y-1.5 text-[13.5px] text-ink-soft max-sm:gap-x-3.5"
            >
              <li
                aria-hidden
                className="font-hand text-[20px] leading-none text-brand-blue"
              >
                key —
              </li>
              {(["class", "after-school", "homeschool", "event"] as const).map(
                (kind) => (
                  <li key={kind} className="inline-flex items-center gap-[7px]">
                    <Marker kind={kind} />
                    {
                      {
                        class: "Classes",
                        "after-school": "Clubs, after-school",
                        homeschool: "Clubs, homeschool",
                        event: "Events",
                      }[kind]
                    }
                  </li>
                ),
              )}
              <li className="inline-flex items-center gap-[7px]">
                <span
                  aria-hidden
                  className="relative mr-[5px] ml-1 inline-grid h-[18px] min-w-[18px] place-items-center"
                >
                  <TodayRing className="h-6 w-[30px]" />
                  <DayNumber
                    day={Number(today.slice(8))}
                    struck={false}
                    className="text-[13px]"
                  />
                </span>
                today
              </li>
              <li className="inline-flex items-center gap-[7px]">
                <span
                  aria-hidden
                  className="relative mr-[5px] ml-1 inline-grid h-[18px] min-w-[18px] place-items-center"
                >
                  <DayNumber day={2} struck className="text-[13px]" />
                </span>
                already happened
              </li>
            </ul>
            <p
              role="status"
              className="font-hand text-[20px] leading-[1.1] text-brand-blue"
            >
              {shown.length
                ? `${shown.length} on the calendar in ${monthName(month)}`
                : `nothing showing in ${monthName(month)}`}
            </p>
          </div>
        </section>

        {/* detail note: beside the day on desktop (non-modal), a bottom sheet in compact mode (modal) */}
        <dialog
          ref={dialogRef}
          aria-labelledby="calendar-detail-title"
          onCancel={(e) => {
            e.preventDefault();
            closeDetail();
          }}
          onClick={(e) => {
            if (open?.modal && e.target === e.currentTarget) closeDetail();
          }}
          className={cx(
            "z-30 m-0 max-h-none max-w-none overflow-visible border-0 bg-transparent p-0 text-ink [scroll-margin:96px_0_24px] backdrop:bg-ink/50",
            open?.modal
              ? "fixed inset-x-3 top-auto bottom-3.5 w-auto"
              : "absolute inset-auto w-[344px]",
          )}
        >
          {openItems.length > 0 && (
            <div
              className={cx(
                "tape relative flex animate-[menu-in_160ms_ease-out] flex-col border border-ink/18 bg-card shadow-[5px_6px_0_rgba(56,52,42,0.25)]",
                open?.modal ? "max-h-[min(82dvh,640px)]" : "-rotate-[0.5deg]",
              )}
            >
              <button
                ref={closeRef}
                type="button"
                onClick={() => closeDetail()}
                aria-label="Close details"
                className="absolute top-1 right-1 z-[2] grid size-11 cursor-pointer place-items-center rounded-full text-ink-soft hover:text-rust"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden
                  className="size-[22px] fill-none stroke-current stroke-[2.25] [stroke-linecap:round]"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
              <div
                className={cx(
                  "min-h-0 overscroll-contain",
                  open?.modal
                    ? "overflow-y-auto px-5 pt-6 pb-[22px]"
                    : "px-6 pt-[26px] pb-6",
                )}
              >
                {openItems.length === 1 ? (
                  <Detail item={openItems[0]} today={today} />
                ) : (
                  <>
                    <h3
                      id="calendar-detail-title"
                      className="pr-10 font-hand text-[23px] leading-[1.1] text-brand-blue"
                    >
                      {longDate(openItems[0].date)}
                    </h3>
                    {openItems.map((item) => (
                      <div
                        key={item.id}
                        className="mt-4 border-t-[1.5px] border-dashed border-ink/25 pt-5"
                      >
                        <Detail
                          item={item}
                          today={today}
                          labelsDialog={false}
                        />
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          )}
        </dialog>
      </div>

      {/* day by day: carries the content when the grid shrinks to name blocks */}
      <section
        id="day-by-day"
        aria-labelledby="calendar-agenda-title"
        className="mt-11 hidden max-[960px]:block"
      >
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2
            id="calendar-agenda-title"
            ref={agendaHeadingRef}
            tabIndex={-1}
            className="text-[clamp(24px,3vw,30px)] leading-[1.2] font-bold focus:outline-none"
          >
            Day by day.
          </h2>
          <p
            aria-live="polite"
            className="font-hand text-[21px] leading-none text-brand-blue"
          >
            {agendaFrom === today ? "today" : shortDate(agendaFrom)} –{" "}
            {shortDate(agendaEnd)}
          </p>
        </div>
        {agendaRows.length === 0 && (
          <p className="mt-5 font-hand text-[23px] leading-[1.2] text-ink-soft">
            nothing penciled in for these days
            {filtered && " with these filters"}
          </p>
        )}
        {agendaRows.length > 0 && (
          <ol className="mt-5 grid gap-3.5">
            {agendaRows.map(({ date, note }) => {
              if (note) {
                return (
                  <li
                    key={`note-${note.from}-${note.text}`}
                    className="-rotate-1 px-1 py-0.5 text-center font-hand text-[23px] leading-[1.15] text-rust"
                  >
                    {note.text}
                    <span className="block font-serif text-[14px] leading-[1.4] italic text-ink-soft">
                      {note.from === note.to
                        ? shortDate(note.from)
                        : `${shortDate(note.from)} – ${shortDate(note.to)}`}
                    </span>
                  </li>
                );
              }
              const isPast = date < today;
              return (
                <li
                  key={date}
                  className={cx(
                    "grid grid-cols-[52px_minmax(0,1fr)] gap-3.5 border bg-card py-3.5 pr-3.5 pl-3 shadow-[2px_3px_0_rgba(56,52,42,0.1)]",
                    date === today ? "border-rust/60" : "border-ink/18",
                  )}
                >
                  <div className={cx("flex", isPast && "opacity-55")}>
                    <DateBlock date={date} past={isPast} compact />
                  </div>
                  <div className={cx(isPast && "opacity-55")}>
                    {date === today && (
                      <p className="font-hand text-[20px] leading-none text-rust">
                        today
                      </p>
                    )}
                    <ul className="[&>li+li]:mt-2.5 [&>li+li]:border-t [&>li+li]:border-dashed [&>li+li]:border-ink/18 [&>li+li]:pt-2.5">
                      {agendaItems
                        .filter((item) => item.date === date)
                        .map((item) => {
                          const kind = markerKind(item);
                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                data-item
                                aria-haspopup="dialog"
                                onClick={(e) =>
                                  openDetail([item.id], e.currentTarget)
                                }
                                className="block w-full cursor-pointer text-left"
                              >
                                <span className="flex items-center gap-1.5 font-sans text-[10.5px] leading-[1.4] font-bold tracking-[0.08em] uppercase text-ink-soft">
                                  <Marker kind={kind} />
                                  {KINDS[kind].long}
                                </span>
                                <span className="mt-0.5 block text-[17px] leading-[1.25] font-bold">
                                  {item.name}
                                </span>
                                <span className="mt-0.5 block text-[14px] italic text-ink-soft">
                                  {[
                                    item.time ?? "time TBD",
                                    item.room,
                                    item.ages,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </span>
                                {item.note && (
                                  <span
                                    className={`block font-hand text-[18px] leading-[1.15] ${noteColor(item)}`}
                                  >
                                    {item.note}
                                  </span>
                                )}
                                <span className="text-link mt-1 inline-block">
                                  details{item.price && ` · ${item.price}`} →
                                </span>
                              </button>
                            </li>
                          );
                        })}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <nav
          aria-label="Other weeks"
          className="mt-5 flex items-center justify-between gap-3"
        >
          {[
            {
              by: -1,
              label: "last week",
              disabled: agendaStart <= firstDay,
            },
            {
              by: 1,
              label: "next week",
              disabled: addDays(agendaStart, AGENDA_DAYS) > lastDay,
            },
          ].map(({ by, label, disabled }) => (
            <button
              key={by}
              type="button"
              disabled={disabled}
              onClick={() => pageAgenda(by)}
              className="cursor-pointer rounded-[3px] border-[1.5px] border-ink bg-card px-3.5 py-2 text-[15px] italic shadow-[2px_2px_0_rgba(56,52,42,0.65)] transition-[translate,box-shadow] duration-100 enabled:active:translate-x-[2px] enabled:active:translate-y-[2px] enabled:active:shadow-none disabled:invisible"
            >
              {by < 0 && <span aria-hidden>← </span>}
              {label}
              {by > 0 && <span aria-hidden> →</span>}
            </button>
          ))}
        </nav>
      </section>
    </>
  );
}
