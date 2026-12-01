import type { Metadata } from "next";
import ServiceDetail from "@/components/site/ServiceDetail";
import { bodyShopServices } from "@/data";
import { getSettings } from "@/data/db";

export const metadata: Metadata = {
  title: "Collision Center",
  description:
    "Collision repair for BMW, Mercedes-Benz, Audi and Lexus: accident repair, paintless dent repair, color-matched paint, frame straightening and insurance claims assistance.",
  keywords: ["collision center", "auto body shop", "paintless dent repair", "luxury car collision repair", "insurance claims"],
  alternates: { canonical: "/after-sales/paint-body-shop" },
};

export const dynamic = "force-dynamic";

const SECTIONS = [
  { heading: "Color-matched refinishing", body: "Computerized color matching and a downdraft paint booth for a finish that matches the rest of the vehicle." },
  { heading: "OEM parts & procedures", body: "Genuine OEM panels and manufacturer repair procedures protect safety systems and resale value." },
  { heading: "Insurance claims help", body: "We work with your insurance company, document the damage and keep you updated through the repair." },
];

const STATS = [
  { num: "[XX]+", label: "Years of collision repair" },
  { num: "OEM", label: "Genuine panels and parts" },
  { num: "4", label: "Brands repaired" },
  { num: "[XX]", label: "Repair bays" },
];

export default async function CollisionCenterPage() {
  const settings = await getSettings();
  return (
    <ServiceDetail
      eyebrow="Service · Collision Center"
      title="Collision Center"
      intro="From a parking-lot scuff to major collision damage, our collision center restores your vehicle's appearance and safety. We coordinate with your insurer, so getting back on the road is simple."
      icon="bodyshop"
      image="/images/site/body-shop.jpg"
      imageAlt="Vehicle panel being refinished in the collision center"
      tone="red"
      badge="OEM repair procedures"
      chips={["Repair estimates", "Color-matched paint", "OEM panels", "Insurance claims help", "Loaner vehicles"]}
      book={{ href: "/online-inquiry", label: "Get a repair estimate" }}
      callPhone={settings.warrantyPhone}
      stats={STATS}
      servicesHeading="Collision & paint services"
      servicesIntro="Body and paint work for BMW, Mercedes-Benz, Audi and Lexus vehicles, completed with OEM parts and a factory-matched finish."
      services={bodyShopServices}
      sections={SECTIONS}
      closing="Whether it's a minor touch-up or a major repair, we return your vehicle looking and driving the way it should."
    />
  );
}
