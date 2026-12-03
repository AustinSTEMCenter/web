"use client";

import { useActionState, useEffect, useRef } from "react";
import { joinNewsletter, type NewsletterState } from "@/app/actions/newsletter";
import { Stamp } from "@/components/notebook";
import { newsletterInterests, newsletterRoles } from "@/lib/data/newsletter";

const inputClass =
  "mt-1.5 w-full border border-ink/25 bg-card px-3 py-2.5 text-[16px] shadow-[2px_2px_0_rgba(56,52,42,0.08)] outline-none focus:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue";

const initialState: NewsletterState = { status: "idle" };

function Required() {
  return <span aria-hidden="true"> *</span>;
}

/** `onDone` adds a "Done" button to the thank-you note, for closing a popup. */
export function NewsletterForm({ onDone }: { onDone?: () => void }) {
  const [state, formAction, pending] = useActionState(
    joinNewsletter,
    initialState,
  );

  if (state.status === "success") {
    return <Success firstName={state.firstName} onDone={onDone} />;
  }

  // React resets the form after every submit; on an error, refill it with
  // what the person typed so they only have to fix the one thing.
  const values = state.status === "error" ? state.values : undefined;

  return (
    <form action={formAction} className="relative">
      {/* honeypot — hidden from people, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-0">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block text-[15px]">
          <span className="font-semibold">
            First name
            <Required />
          </span>
          <input
            type="text"
            name="firstName"
            required
            autoComplete="given-name"
            defaultValue={values?.firstName}
            className={inputClass}
          />
        </label>
        <label className="block text-[15px]">
          <span className="font-semibold">
            Last name
            <Required />
          </span>
          <input
            type="text"
            name="lastName"
            required
            autoComplete="family-name"
            defaultValue={values?.lastName}
            className={inputClass}
          />
        </label>
      </div>

      <label className="mt-3 block text-[15px]">
        <span className="font-semibold">
          Email
          <Required />
        </span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          defaultValue={values?.email}
          className={inputClass}
        />
      </label>

      <label className="mt-3 block text-[15px]">
        <span className="font-semibold">I&rsquo;m a…</span>{" "}
        <span className="italic whitespace-nowrap text-ink-soft">(optional)</span>
        <select
          name="role"
          defaultValue={values?.role ?? ""}
          className={inputClass}
        >
          <option value="">pick one…</option>
          {newsletterRoles.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="mt-4">
        <legend className="text-[15px]">
          <span className="font-semibold">What should we tell you about?</span>{" "}
          <span className="italic whitespace-nowrap text-ink-soft">(pick any)</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {newsletterInterests.map((i) => (
            <label key={i.value} className="cursor-pointer">
              <input
                type="checkbox"
                name="interests"
                value={i.value}
                defaultChecked={values?.interests.includes(i.value)}
                className="peer sr-only"
              />
              <span className="flex min-h-10 items-center rounded-[3px] border border-ink/25 bg-card px-3.5 text-[15px] leading-tight transition-colors hover:border-brand-blue peer-checked:border-brand-blue peer-checked:bg-brand-blue peer-checked:text-paper peer-checked:shadow-[2px_2px_0_rgba(56,52,42,0.65)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-blue">
                {i.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {state.status === "error" && (
        <p
          role="alert"
          className="mt-4 border-l-[3px] border-rust bg-rust/5 px-3 py-2 text-[14.5px] text-ink"
        >
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn btn-rust mt-5">
        {pending ? "Signing you up…" : "Sign me up →"}
      </button>
    </form>
  );
}

/** Takes focus when it appears, so screen readers announce it and keyboard
 * users aren't dropped back at the top of the page. */
function Success({
  firstName,
  onDone,
}: {
  firstName: string;
  onDone?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);

  return (
    <div ref={ref} tabIndex={-1} role="status" className="outline-none">
      <Stamp>You&rsquo;re in</Stamp>
      <p className="mt-4 text-[19px] font-bold">
        You&rsquo;re on the list{firstName && `, ${firstName}`}!
      </p>
      <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
        Center news will land in your inbox. You can unsubscribe anytime.
      </p>
      <p className="mt-2 font-hand text-[22px] text-rust">see you soon!</p>
      {onDone && (
        <button type="button" onClick={onDone} className="btn btn-blue mt-5">
          Done
        </button>
      )}
    </div>
  );
}
