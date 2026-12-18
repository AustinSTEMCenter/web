import type { Metadata } from "next";
import { FieldTripBooking } from "@/components/field-trip-booking";
import { NoteCard, SectionHeading } from "@/components/notebook";
import { ProgramPage } from "@/components/program-page";
import { getFieldTripAvailability } from "@/lib/data/field-trip-availability";
import { getProgram } from "@/lib/data/programs";

export const metadata: Metadata = {
  alternates: { canonical: "/programs/field-trips" },
  title: "STEM Field Trips for Schools",
  description:
    "Hands-on STEM field trips for school groups, ages 8–18, at the Austin STEM Center: a guided tour with a caliper-building activity, plus an optional class. From $10 a student.",
};

// refresh open dates hourly (and pick up the company calendar once connected)
export const revalidate = 3600;

export default async function FieldTripsPage() {
  const availability = await getFieldTripAvailability();

  return (
    <ProgramPage program={getProgram("field-trips")!}>
      <section id="book" className="mt-16">
        <NoteCard flat className="max-w-[680px]">
          <SectionHeading>Plan a field trip.</SectionHeading>
          <p className="mt-3 text-[17px] text-ink-soft">
            Pick an open Tuesday or Thursday, choose a trip and a morning or
            afternoon slot, and tell us about your group. We&rsquo;ll follow
            up by email to confirm.
          </p>
        </NoteCard>
        <FieldTripBooking availability={availability} />
      </section>
    </ProgramPage>
  );
}
