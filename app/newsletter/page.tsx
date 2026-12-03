import type { Metadata } from "next";
import { PaperPlane } from "@/components/doodles";
import { NewsletterForm } from "@/components/newsletter-form";
import { PageIntro } from "@/components/notebook";

/*
 * The newsletter signup as its own page, for the QR code we bring to events.
 * Unlisted on purpose: nothing on the site links here, it's left out of
 * sitemap.ts, and search engines are asked not to index it. The site's own
 * links open the same form in a popup (components/newsletter-signup.tsx).
 */
export const metadata: Metadata = {
  alternates: { canonical: "/newsletter" },
  title: "Newsletter",
  description:
    "Registration dates, new programs, and upcoming events from the Austin STEM Center, straight to your inbox.",
  robots: { index: false, follow: true },
};

export default function NewsletterPage() {
  return (
    <>
      <PageIntro
        note="stay in the loop"
        title={
          <>
            Get <span className="hl">center news</span> in your inbox.
          </>
        }
        doodle={<PaperPlane className="h-12 -rotate-6 text-brand-blue/55" />}
      />
      <p className="mt-3 max-w-[52ch] text-[17px] leading-relaxed text-pretty text-ink-soft">
        Registration dates, new programs, and upcoming events, straight
        from us.
      </p>

      <div className="tape relative mt-6 mb-6 md:mt-10 max-w-[560px] border border-ink/18 bg-card px-7 pt-8 pb-7 shadow-[3px_4px_0_rgba(56,52,42,0.12)] max-md:px-5">
        <NewsletterForm />
      </div>
    </>
  );
}
