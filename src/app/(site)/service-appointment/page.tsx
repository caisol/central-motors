import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import BookingWizard from "@/components/site/BookingWizard";
import GoogleMap from "@/components/site/GoogleMap";
import { getSettings, getProductNames } from "@/data/db";
import { dealerHours } from "@/data/content";

export const metadata: Metadata = {
  title: "Schedule Service",
  description: "Schedule a service appointment for your BMW, Mercedes-Benz, Audi or Lexus. Pick a day and time and we'll confirm your appointment.",
  keywords: ["schedule service", "service appointment", "luxury car service"],
  alternates: { canonical: "/service-appointment" },
};

export const dynamic = "force-dynamic";

export default async function ServiceAppointmentPage() {
  const [settings, models] = await Promise.all([getSettings(), getProductNames()]);
  return (
    <>
      <PageHero
        eyebrow="Service Center"
        title="Schedule Service"
        subtitle={`Service hours: ${dealerHours.find((h) => h.dept === "Service")?.summary ?? ""}. Pick a day and time that works for you and we'll confirm your appointment. Service: ${settings.servicePhone}`}
      />
      <section className="mx-auto max-w-[860px] px-5 py-[46px] sm:px-8">
        <BookingWizard models={models} />
      </section>

      {/* service location, so customers know exactly where to come */}
      <section className="mx-auto max-w-[860px] px-5 pb-20 pt-2 sm:px-8">
        <h2 className="font-display text-[17px] font-bold text-ink">Where to find the service drive</h2>
        <p className="mt-1 text-[13.5px] text-ink-muted">{settings.address}. Please arrive 10 minutes before your appointment.</p>
        <GoogleMap className="mt-4 h-[300px]" />
      </section>
    </>
  );
}
