import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import ProductsBrowser from "@/components/site/ProductsBrowser";
import { getProducts, getCategories } from "@/data/db";

export const metadata: Metadata = {
  title: "New Luxury Vehicles: BMW, Mercedes-Benz, Audi & Lexus",
  description:
    "Browse popular new BMW, Mercedes-Benz, Audi and Lexus models. Compare trims, MSRP, specs and colors, then book a test drive online.",
  keywords: ["new BMW", "new Mercedes-Benz", "new Audi", "new Lexus", "luxury car dealer", "MSRP", "test drive"],
  alternates: { canonical: "/products" },
};

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [products, brands] = await Promise.all([getProducts(), getCategories()]);
  return (
    <>
      <PageHero
        eyebrow="Our lineup"
        title="All models"
        subtitle="Popular new models from BMW, Mercedes-Benz, Audi and Lexus. Prices shown are starting MSRP."
      />
      <div className="pt-10">
        <ProductsBrowser products={products} brands={brands} />
      </div>
    </>
  );
}
