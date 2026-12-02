/*
 * Givebutter API (https://docs.givebutter.com/api-reference/authentication).
 * Server-only: GIVEBUTTER_API_KEY has access to the whole Givebutter account,
 * so it must never reach the browser.
 *
 * Behavior checked against the live API (Dec 2026), beyond what the docs say:
 * - POST /contacts only matches an existing contact when name AND email match,
 *   so we look people up by email first to avoid duplicates.
 * - first_name and last_name must be sent together (or not at all).
 * - A ZIP isn't stored without a full street address, so we don't send one.
 * - email_subscription only takes effect on create; an existing contact who
 *   unsubscribed stays unsubscribed (they can rejoin from any Givebutter email).
 */
const API = "https://api.givebutter.com/v1";

/** Tag that marks newsletter signups in Givebutter contacts. */
export const NEWSLETTER_TAG = "Newsletter";

export class GivebutterValidationError extends Error {}

async function givebutter<T>(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<T> {
  const key = process.env.GIVEBUTTER_API_KEY;
  if (!key) throw new Error("GIVEBUTTER_API_KEY not set");

  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 422) {
    throw new GivebutterValidationError(await res.text());
  }
  if (!res.ok) {
    throw new Error(`Givebutter ${method} ${path} responded ${res.status}`);
  }
  return res.json() as Promise<T>;
}

type Contact = { id: number };

export type NewsletterSignup = {
  email: string;
  firstName: string;
  lastName: string;
  /** Extra tags (role, interests) on top of NEWSLETTER_TAG. */
  tags: string[];
};

/**
 * Adds someone to the newsletter. An existing contact (matched by email) just
 * gets the tags added; otherwise a new contact is created, opted into email.
 */
export async function subscribeToNewsletter(signup: NewsletterSignup) {
  const tags = [NEWSLETTER_TAG, ...signup.tags];

  const { data: matches } = await givebutter<{ data: Contact[] }>(
    "GET",
    `/contacts?email=${encodeURIComponent(signup.email)}`,
  );
  if (matches.length > 0) {
    await givebutter("POST", `/contacts/${matches[0].id}/tags/add`, { tags });
    return;
  }

  await givebutter("POST", "/contacts", {
    primary_email: signup.email,
    first_name: signup.firstName,
    last_name: signup.lastName,
    email_subscription: true,
    tags,
  });
}
