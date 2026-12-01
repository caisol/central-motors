import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import { LegalBlock, LegalNotice, LegalContact } from "@/components/site/Legal";
import { getSettings } from "@/data/db";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Our commitment to an accessible website for people with disabilities, and how to get help.",
  alternates: { canonical: "/accessibility" },
};

export const dynamic = "force-dynamic";

export default async function AccessibilityPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero eyebrow="For everyone" title="Accessibility Statement" subtitle="We want every visitor to be able to use this website." />
      <section className="container-site py-[50px] pb-20">
        <div className="mx-auto max-w-[820px]">
          <LegalNotice />
          <p className="mt-6 text-sm text-ink-muted">Last updated: [MM/DD/YYYY]</p>

          <LegalBlock title="Our commitment">
            <p>
              {settings.siteName} is committed to making this website accessible to people with disabilities. We aim to meet the Web
              Content Accessibility Guidelines (WCAG) 2.1 Level AA and test the site with keyboard navigation and screen readers.
            </p>
          </LegalBlock>

          <LegalBlock title="Ongoing work">
            <p>
              Accessibility is ongoing. Some content, including third-party tools and documents, may not yet fully meet the standard.
              [Placeholder text: describe any known limitations and your review schedule.]
            </p>
          </LegalBlock>

          <LegalBlock title="Need help or found a barrier?">
            <p>
              If you have trouble using any part of this site, or need information in another format, call us at {settings.phone} or
              email {settings.email}. Tell us the page and the problem, and we will help you get the information or complete your
              request another way.
            </p>
            <LegalContact settings={settings} />
          </LegalBlock>
        </div>
      </section>
    </>
  );
}
