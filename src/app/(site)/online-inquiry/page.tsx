import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import SubmitForm, { type Field } from "@/components/site/SubmitForm";
import { getProductNames } from "@/data/db";
import { TCPA_CONSENT } from "@/data/content";

export const metadata: Metadata = {
  title: "Get a Quote",
  description: "Tell us which BMW, Mercedes-Benz, Audi or Lexus model you're interested in and our sales team will reach out with pricing and availability.",
  alternates: { canonical: "/online-inquiry" },
};

export const dynamic = "force-dynamic";

export default async function OnlineInquiryPage({ searchParams }: { searchParams: { product?: string } }) {
  const names = await getProductNames();
  const preselect = searchParams.product && names.includes(searchParams.product) ? searchParams.product : "";

  const fields: Field[] = [
    { name: "firstName", label: "First name", required: true, placeholder: "Jane" },
    { name: "lastName", label: "Last name", required: true, placeholder: "Doe" },
    { name: "email", label: "Email", type: "email", required: true, placeholder: "jane.doe@example.com" },
    { name: "phone", label: "Phone", type: "tel", required: true, placeholder: "(212) 555-0199" },
    { name: "zip", label: "ZIP code", placeholder: "00000", inputMode: "numeric", autoComplete: "postal-code" },
    { name: "method", label: "Preferred contact method", type: "select", options: ["Phone call", "Text message", "Email"] },
    { name: "product", label: "Vehicle of interest", type: "select", required: true, options: names, full: true },
    { name: "message", label: "Message", type: "textarea", full: true, placeholder: "Trim, color, trade-in or financing questions?" },
  ];

  return (
    <>
      <PageHero eyebrow="Sales" title="Get a Quote" subtitle="Tell us which model you're interested in and our sales team will reach out with pricing and availability." />
      <section className="mx-auto max-w-[820px] px-5 py-[46px] pb-20 sm:px-8">
        <div className="card p-[30px]">
          <SubmitForm
            endpoint="/api/inquiry"
            fields={fields}
            defaultValues={{ product: preselect }}
            submitLabel="Submit inquiry"
            successTitle="Inquiry submitted"
            successMessage="Thanks, we've received your inquiry and our sales team will contact you shortly."
            resetLabel="New inquiry"
            consentText={TCPA_CONSENT}
          />
        </div>
      </section>
    </>
  );
}
