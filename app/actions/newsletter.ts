"use server";

import { newsletterInterests, newsletterRoles } from "@/lib/data/newsletter";
import {
  GivebutterValidationError,
  subscribeToNewsletter,
} from "@/lib/givebutter";

/** What the person typed, sent back on errors so the form can refill itself. */
export type NewsletterValues = {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  interests: string[];
};

export type NewsletterState =
  | { status: "idle" }
  | { status: "success"; firstName: string }
  | { status: "error"; message: string; values: NewsletterValues };

export async function joinNewsletter(
  _prev: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const get = (name: string) => (formData.get(name) ?? "").toString().trim();

  const values: NewsletterValues = {
    firstName: get("firstName"),
    lastName: get("lastName"),
    email: get("email"),
    role: get("role"),
    interests: formData.getAll("interests").map(String),
  };
  const { firstName, lastName, email } = values;
  const fail = (message: string): NewsletterState => ({
    status: "error",
    message,
    values,
  });

  // honeypot — bots fill every field; humans never see this one
  if (get("website") !== "") return { status: "success", firstName };

  if (!firstName || !lastName) {
    return fail("We need your first and last name to sign you up.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("That email doesn't look quite right. Mind checking it?");
  }

  // only tags from our own lists, whatever the form posted
  const role = newsletterRoles.find((r) => r.value === values.role);
  const picked = new Set(values.interests);
  const tags = [
    ...(role ? [role.tag] : []),
    ...newsletterInterests.filter((i) => picked.has(i.value)).map((i) => i.tag),
  ];

  const signup = { email, firstName, lastName, tags };

  // Local dev without a key: pretend it worked so the form can be tried out.
  if (!process.env.GIVEBUTTER_API_KEY && process.env.NODE_ENV !== "production") {
    console.info("[newsletter] no GIVEBUTTER_API_KEY; would subscribe", signup);
    return { status: "success", firstName };
  }

  try {
    await subscribeToNewsletter(signup);
  } catch (err) {
    if (err instanceof GivebutterValidationError) {
      console.error("Newsletter signup rejected:", err.message);
      return fail(
        "Givebutter didn't accept that. Mind double-checking your name and email?",
      );
    }
    console.error("Newsletter signup failed:", err);
    return fail(
      "Something went wrong on our end, sorry! Please try again in a few minutes.",
    );
  }

  return { status: "success", firstName };
}
