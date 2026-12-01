import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import { LegalBlock, LegalNotice, LegalContact } from "@/components/site/Legal";
import { getSettings } from "@/data/db";
import { TRADEMARK_NOTICE, MSRP_DISCLAIMER, EPA_DISCLAIMER } from "@/data/content";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms that apply when you use the [Dealership Name] website, including pricing, fuel economy and trademark notices.",
  alternates: { canonical: "/terms" },
};

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const settings = await getSettings();
  const name = settings.siteName;
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of Use" subtitle="The rules that apply when you use this website." />
      <section className="container-site py-[50px] pb-20">
        <div className="mx-auto max-w-[820px]">
          <LegalNotice />
          <p className="mt-6 text-sm text-ink-muted">Last updated: [MM/DD/YYYY]</p>

          <LegalBlock title="1. Acceptance of terms">
            <p>
              By using this website you agree to these Terms of Use and our{" "}
              <Link href="/privacy" className="font-semibold text-brand-blue">Privacy Policy</Link>. If you do not agree, please do
              not use the site.
            </p>
          </LegalBlock>

          <LegalBlock title="2. Demo template notice">
            <p>
              This website is a demonstration template. {name}, its address, phone numbers, staff, prices, offers and inventory are
              placeholder content and are not a real offer to sell or service any vehicle.
            </p>
          </LegalBlock>

          <LegalBlock title="3. Vehicle information and pricing">
            <p>
              We try to keep vehicle information accurate, but prices, specifications, equipment, colors, photos and availability may
              contain errors or change without notice, and are not an offer. Vehicles shown may include optional equipment. Please
              confirm all details with a sales representative before purchase.
            </p>
            <p><strong>MSRP:</strong> {MSRP_DISCLAIMER}</p>
            <p><strong>Fuel economy:</strong> {EPA_DISCLAIMER} Electric and plug-in hybrid figures are shown in MPGe and miles of range.</p>
          </LegalBlock>

          <LegalBlock title="4. Offers, incentives and specials">
            <p>
              Offers are subject to eligibility, approved credit, residency, stock and expiration dates, and to the manufacturer&apos;s
              program terms. Not all buyers will qualify. See dealer for details. [Offer details]
            </p>
          </LegalBlock>

          <LegalBlock title="5. Forms and submissions">
            <p>
              When you submit a form, you agree to provide accurate information and that we may contact you about your request using
              the details you give us, as described in our Privacy Policy. Consent to marketing calls or texts is not a condition of
              purchase.
            </p>
          </LegalBlock>

          <LegalBlock title="6. Intellectual property and trademarks">
            <p>
              Site content, design and text belong to {name} or its licensors and may not be copied without permission.
            </p>
            <p>{TRADEMARK_NOTICE}</p>
          </LegalBlock>

          <LegalBlock title="7. Third-party links and services">
            <p>
              This site may link to third-party websites and tools (for example, manufacturer or lender sites). We do not control
              and are not responsible for their content or privacy practices.
            </p>
          </LegalBlock>

          <LegalBlock title="8. Prohibited conduct">
            <p>
              You may not use this site unlawfully, attempt to gain unauthorized access, interfere with its operation, or scrape or
              harvest data from it by automated means.
            </p>
          </LegalBlock>

          <LegalBlock title="9. Disclaimer of warranties">
            <p>
              This site and its content are provided &ldquo;as is&rdquo; and &ldquo;as available,&rdquo; without warranties of any
              kind, to the fullest extent permitted by law.
            </p>
          </LegalBlock>

          <LegalBlock title="10. Limitation of liability">
            <p>
              To the extent permitted by the laws of [State], {name} is not liable for indirect, incidental or consequential damages
              arising from your use of this site.
            </p>
          </LegalBlock>

          <LegalBlock title="11. Governing law and venue">
            <p>These terms are governed by the laws of [State]. Any dispute will be brought in the courts of [County], [State].</p>
          </LegalBlock>

          <LegalBlock title="12. Changes and contact">
            <p>We may update these terms at any time by posting a new version on this page. Questions? Contact us:</p>
            <LegalContact settings={settings} />
          </LegalBlock>
        </div>
      </section>
    </>
  );
}
