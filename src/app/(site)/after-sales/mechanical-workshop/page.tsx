import type { Metadata } from "next";
import ServiceDetail from "@/components/site/ServiceDetail";
import { workshopServices } from "@/data";
import { getSettings } from "@/data/db";

export const metadata: Metadata = {
  title: "Service Center",
  description:
    "Factory-trained service for BMW, Mercedes-Benz, Audi and Lexus: scheduled maintenance, express service, diagnostics, brakes, tires, A/C, detailing and loaner vehicles, using genuine OEM parts.",
  keywords: ["luxury car service", "BMW service", "Mercedes-Benz service", "Audi service", "Lexus service", "express service", "tire center"],
  alternates: { canonical: "/after-sales/mechanical-workshop" },
};

export const dynamic = "force-dynamic";

const SECTIONS = [
  { heading: "Factory-trained technicians", body: "Technicians trained on the brands we sell, kept current with manufacturer training. [Placeholder text: add certifications.]" },
  { heading: "Brand diagnostic equipment", body: "Manufacturer diagnostic tools for each brand, so faults are found accurately the first time." },
  { heading: "Genuine OEM parts", body: "Repairs use genuine OEM parts, and our work is backed by a limited warranty. [Placeholder text: state your service warranty terms.]" },
];

const STATS = [
  { num: "[XX]+", label: "Years of service" },
  { num: "[XX]", label: "Service bays" },
  { num: "4", label: "Brands serviced" },
  { num: "[X,XXX]+", label: "Vehicles serviced each year" },
];

export default async function ServiceCenterPage() {
  const settings = await getSettings();
  return (
    <ServiceDetail
      eyebrow="Service · Service Center"
      title="Service Center"
      intro="From your first scheduled maintenance visit to major repairs years later, our service center handles the whole ownership journey to factory standards, protecting performance, safety and resale value."
      icon="workshop"
      image="/images/site/service-workshop.jpg"
      imageAlt="Technician working on a vehicle in the service center"
      tone="cool"
      chips={["Mon–Sat service hours", "Factory-trained technicians", "Genuine OEM parts", "Express service", "Loaner & shuttle"]}
      book={{ href: "/service-appointment", label: "Schedule service" }}
      callPhone={settings.servicePhone}
      stats={STATS}
      servicesHeading="Our service menu"
      servicesIntro="Everything your vehicle needs under one roof, carried out by factory-trained technicians using genuine OEM parts."
      services={workshopServices}
      sections={SECTIONS}
      closing="Whether it's a quick oil change in the express lane or a complex repair, we treat every vehicle with the same care and hand it back running exactly as it should."
    />
  );
}
