import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Gear } from "@/components/doodles";
import { PageIntro, SectionHeading } from "@/components/notebook";
import { getProgram } from "@/lib/data/programs";

export const metadata: Metadata = {
  alternates: { canonical: "/calipers" },
  title: "Calipers",
  description:
    "Our calipers are made in house — a laser-cut wood ruler on a milled aluminum base — and handed to every student to use on an Austin STEM Center field trip.",
};

/**
 * The project video. Set `src` to an embed URL (e.g.
 * https://www.youtube-nocookie.com/embed/<id>) once it's published; while
 * null, the frame shows a "coming soon" placeholder.
 */
const video: { src: string; title: string } | null = null;

// the programs promoted under the video
const promos = ["labs", "after-school-clubs"]
  .map((slug) => getProgram(slug))
  .filter((p) => p !== undefined);

export default function CalipersPage() {
  return (
    <>
      <PageIntro
        note="field notes — made in house"
        title={
          <>
            Calipers, made <span className="hl-teal">right here.</span>
          </>
        }
        doodle={<Gear className="h-14 rotate-12 text-ring-teal/60" />}
        centered
      >
        <p className="text-left text-[17px] text-ink-soft">
          Calipers measure things precisely: the width of a bolt, the
          thickness of a board, the inside of a pipe. Ours are made in our
          own shop, with a laser-cut wood ruler on a milled aluminum base,
          and every student on a field trip gets a pair to use during their
          visit.
        </p>
      </PageIntro>

      {/* the project video, taped in like a photo */}
      <section className="mt-10">
        {/* tilt only the placeholder; a rotated iframe renders the player soft */}
        <figure
          className={`photo mx-auto max-w-[860px] ${video ? "" : "rotate-[0.4deg]"}`}
        >
          {video ? (
            <iframe
              src={video.src}
              title={video.title}
              className="aspect-video w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 border border-dashed border-ink/25 bg-ink/[0.03]">
              <svg
                aria-hidden
                viewBox="0 0 48 48"
                className="h-14 text-brand-blue/60"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinejoin="round"
              >
                <circle cx="24" cy="24" r="20" />
                <path d="M19 15v18l14-9Z" />
              </svg>
              <p className="font-hand text-[24px] text-brand-blue">
                video coming soon
              </p>
            </div>
          )}
          <figcaption className="pt-2 text-center font-hand text-[19px] text-brand-blue">
            from raw stock to calipers in a student&rsquo;s hand
          </figcaption>
        </figure>
      </section>

      {/* promos: where to go after the field trip */}
      <section className="mt-16 pb-4">
        <p className="mb-2 text-center font-hand text-[21px] text-brand-blue">
          caught the bug?
        </p>
        <SectionHeading className="text-center">
          Keep building with us.
        </SectionHeading>

        <div className="mt-8 grid grid-cols-2 gap-8 max-md:grid-cols-1 max-md:gap-y-10">
          {promos.map((p, i) => (
            <Link
              key={p.slug}
              href={p.href}
              className={`tape relative flex flex-col border border-ink/18 bg-card p-4 pb-3.5 shadow-[3px_4px_0_rgba(56,52,42,0.12)] transition-transform duration-200 ease-out hover:-translate-y-1 hover:rotate-0 ${i % 2 ? "rotate-[0.7deg]" : "-rotate-[0.8deg]"}`}
            >
              <Image
                src={p.image}
                alt={p.imageAlt}
                width={640}
                height={400}
                className="aspect-[8/5] w-full border border-ink/10 object-cover"
              />
              <h3 className="mt-3.5 text-[19px] leading-snug font-bold">
                {p.title}
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
                {p.teaser}
              </p>
              <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 pt-3.5">
                <span className="text-[14px] italic text-brand-blue">
                  read more →
                </span>
                {p.pricing && (
                  <span className="font-hand text-[20px] text-rust">
                    from {p.pricing.rows[0].price}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
