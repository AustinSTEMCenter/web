import { PaperPlane } from "@/components/doodles";
import { NewsletterSignup } from "@/components/newsletter-signup";

/** the next season isn't posted yet: check back, or get the newsletter */
export function NextCalendarNote({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  return (
    <div
      // a clip-out coupon: a dashed rust line just inside the edge, taped over
      className={`tape relative flex max-w-[620px] -rotate-[0.4deg] items-center justify-between gap-x-6 gap-y-3 border border-ink/18 bg-card py-5 pr-6 pl-[26px] shadow-[3px_4px_0_rgba(56,52,42,0.1)] before:z-[1] after:pointer-events-none after:absolute after:inset-1.5 after:border-[1.5px] after:border-dashed after:border-rust/55 max-sm:flex-col max-sm:items-start max-sm:px-5 max-sm:pt-6 max-sm:pb-5 ${className}`}
    >
      <div className="flex items-center gap-3">
        <span aria-hidden className="shrink-0 max-sm:hidden">
          <PaperPlane className="h-7 -rotate-6 text-brand-blue/60" />
        </span>
        <p className="text-[16px] leading-snug text-pretty">
          We&rsquo;ll be announcing our {name} programming soon. Check back
          here, or sign up for our newsletter to be the first to know!
        </p>
      </div>
      <NewsletterSignup
        href="/#newsletter"
        className="btn btn-outline shrink-0"
      >
        Sign up →
      </NewsletterSignup>
    </div>
  );
}
