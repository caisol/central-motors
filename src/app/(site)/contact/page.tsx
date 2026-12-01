import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import SubmitForm, { type Field } from "@/components/site/SubmitForm";
import GoogleMap from "@/components/site/GoogleMap";
import { getSettings } from "@/data/db";
import { dealerHours, TCPA_CONSENT } from "@/data/content";
import { telHref, formatTel } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact [Dealership Name] about BMW, Mercedes-Benz, Audi and Lexus sales, service or parts. Send us a message and our team will get back to you.",
  keywords: ["contact car dealership", "dealership hours", "dealership directions"],
  alternates: { canonical: "/contact" },
};

const fields: Field[] = [
  { name: "firstName", label: "First name", required: true, placeholder: "Jane" },
  { name: "lastName", label: "Last name", required: true, placeholder: "Doe" },
  { name: "email", label: "Email", type: "email", required: true, placeholder: "jane.doe@example.com" },
  { name: "phone", label: "Phone", type: "tel", required: true, placeholder: "(212) 555-0199" },
  { name: "method", label: "Preferred contact method", type: "select", options: ["Phone call", "Text message", "Email"] },
  { name: "intent", label: "I'm interested in", type: "select", options: ["A new vehicle", "Certified pre-owned", "Financing or leasing", "Trade-in appraisal", "Service", "Parts", "General question"] },
  { name: "message", label: "Message", type: "textarea", full: true, placeholder: "How can we help?" },
];

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero eyebrow="Get in touch" title="Contact us" subtitle="Questions about a model, a service or a part? Send us a message and our team will get back to you." />
      <section className="container-site grid grid-cols-1 items-start gap-[34px] py-[50px] pb-20 lg:grid-cols-[1.3fr_.9fr]">
        <div className="card p-[30px]">
          <SubmitForm
            endpoint="/api/contact"
            fields={fields}
            submitLabel="Send message"
            successTitle="Message received"
            successMessage="We've received your message and will be in touch shortly. Thank you for reaching out."
            consentText={TCPA_CONSENT}
          />
        </div>
        <div>
          <div className="rounded-[18px] bg-brand-dark p-[26px] text-ondark">
            <h2 className="mb-4 font-display text-lg font-extrabold text-white">Visit our showroom</h2>
            <div className="text-sm leading-relaxed">{settings.address}</div>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {[
                { label: "Main", value: settings.phone },
                { label: "Sales", value: settings.uan },
                { label: "Service", value: settings.servicePhone },
                { label: "Parts", value: formatTel(settings.tel, settings.telType) },
                { label: "Collision", value: settings.warrantyPhone },
                { label: "Fax", value: settings.fax, noLink: true },
              ]
                .filter((p) => p.value)
                .map((p) => (
                  <div key={p.label}>
                    <span className="text-ondark-faint">{p.label}</span>
                    <br />
                    {p.noLink ? (
                      <span className="font-semibold text-white">{p.value}</span>
                    ) : (
                      <a href={telHref(p.value)} className="font-semibold text-white">{p.value}</a>
                    )}
                  </div>
                ))}
            </div>
            <div className="mt-2.5 text-sm">
              <span className="text-ondark-faint">Email</span><br />
              <a href={`mailto:${settings.email}`} className="inline-block py-1 font-semibold text-white">{settings.email}</a>
              {settings.email2 && (<><br /><a href={`mailto:${settings.email2}`} className="inline-block py-1 font-semibold text-white">{settings.email2}</a></>)}
            </div>
            <div className="mt-2.5 text-sm">
              <span className="text-ondark-faint">Hours ([Time Zone])</span>
              {dealerHours.map((h) => (
                <div key={h.dept} className="mt-1"><span className="font-semibold text-white">{h.dept}:</span> {h.summary}</div>
              ))}
            </div>
          </div>
          <GoogleMap className="mt-4 h-[260px]" />
        </div>
      </section>
    </>
  );
}
