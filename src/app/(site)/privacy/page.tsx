import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import { LegalBlock, LegalNotice, LegalContact } from "@/components/site/Legal";
import { getSettings } from "@/data/db";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How [Dealership Name] collects, uses, shares and protects personal information, and the privacy rights available to you.",
  alternates: { canonical: "/privacy" },
};

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const settings = await getSettings();
  const name = settings.siteName;
  return (
    <>
      <PageHero eyebrow="Your data" title="Privacy Policy" subtitle="How we collect, use, share and protect your personal information." />
      <section className="container-site py-[50px] pb-20">
        <div className="mx-auto max-w-[820px]">
          <LegalNotice />
          <p className="mt-6 text-sm text-ink-muted">Last updated: [MM/DD/YYYY]</p>

          <LegalBlock title="1. Who we are">
            <p>
              {name} (&ldquo;we,&rdquo; &ldquo;us&rdquo;) is a motor vehicle dealership located at {settings.address}. This
              policy explains how we handle personal information collected through this website, by phone, text, email and
              chat, and at the dealership.
            </p>
          </LegalBlock>

          <LegalBlock title="2. Information we collect">
            <ul className="ml-5 list-disc space-y-1.5">
              <li><strong>Contact details:</strong> name, email address, phone number, ZIP code and preferred contact method.</li>
              <li><strong>Vehicle information:</strong> vehicles of interest, trade-in details (year, make, model, mileage, VIN) and service history.</li>
              <li><strong>Financing information:</strong> details you provide on a credit application, collected only through a secure application.</li>
              <li><strong>Device and usage data:</strong> IP address, browser type, pages viewed and cookie identifiers.</li>
              <li><strong>Communications:</strong> messages, call recordings where permitted by law, and text messages.</li>
            </ul>
          </LegalBlock>

          <LegalBlock title="3. How we collect it">
            <p>
              Directly from you through forms, calls, texts, chat and visits; automatically through cookies and analytics tools;
              and from third parties such as manufacturers, lenders and lead providers. [Placeholder text: list your actual sources.]
            </p>
          </LegalBlock>

          <LegalBlock title="4. How we use it">
            <ul className="ml-5 list-disc space-y-1.5">
              <li>To respond to your requests and provide quotes, test drives and service appointments.</li>
              <li>To process vehicle sales, leases, trade-ins, financing and warranty work.</li>
              <li>To send marketing you have agreed to receive (see Marketing choices below).</li>
              <li>To prevent fraud, secure our systems and comply with legal obligations.</li>
            </ul>
          </LegalBlock>

          <LegalBlock title="5. How we share it">
            <p>
              We share personal information with vehicle manufacturers and their finance arms, lenders, service providers who help
              us run our business (such as email, hosting and CRM vendors), and government agencies where required by law.
              [Placeholder text: state accurately whether you sell or share personal information, including for cross-context
              behavioral advertising.]
            </p>
          </LegalBlock>

          <LegalBlock title="6. Cookies and tracking">
            <p>
              We use cookies that are necessary for the site to work and may use analytics and advertising cookies.
              [Placeholder text: list the cookie types and tools you use.] You can control cookies in your browser settings, and
              we honor Global Privacy Control (GPC) signals as an opt-out of sale or sharing where required.
            </p>
          </LegalBlock>

          <LegalBlock title="7. Marketing choices">
            <ul className="ml-5 list-disc space-y-1.5">
              <li><strong>Email:</strong> every marketing email includes an unsubscribe link. We honor opt-out requests promptly, within the time required by the CAN-SPAM Act.</li>
              <li><strong>Text messages:</strong> reply STOP to any text to opt out. Consent to receive marketing texts or automated calls is never a condition of purchase.</li>
              <li><strong>Phone:</strong> ask us to add your number to our internal do-not-call list.</li>
            </ul>
          </LegalBlock>

          <LegalBlock title="8. Your California privacy rights (CCPA/CPRA)" id="ccpa">
            <p>If you are a California resident, you have the right to:</p>
            <ul className="ml-5 mt-2 list-disc space-y-1.5">
              <li>Know what personal information we collect, use, disclose, sell or share, and request a copy of it.</li>
              <li>Request deletion of personal information we collected from you, subject to legal exceptions.</li>
              <li>Request correction of inaccurate personal information.</li>
              <li>Opt out of the sale or sharing of your personal information.</li>
              <li>Limit the use and disclosure of sensitive personal information.</li>
              <li>Not be discriminated or retaliated against for exercising these rights.</li>
            </ul>
            <div className="mt-4 rounded-[14px] border border-line bg-paper p-5">
              <h3 className="font-display text-[16px] font-bold text-ink">Do Not Sell or Share My Personal Information</h3>
              <p className="mt-1.5">
                To opt out of the sale or sharing of your personal information, email{" "}
                <a href={`mailto:${settings.email}`} className="font-semibold text-brand-blue">{settings.email}</a> with the subject
                &ldquo;Do Not Sell or Share,&rdquo; call {settings.phone}, or enable Global Privacy Control in your browser.
                [Placeholder text: add your opt-out form or link.] We will verify your request before acting on it. An authorized
                agent may submit a request on your behalf.
              </p>
            </div>
          </LegalBlock>

          <LegalBlock title="9. Other state privacy rights">
            <p>
              Residents of other states with consumer privacy laws may have similar rights to access, correct, delete and opt out,
              and to appeal a decision we make about a request. [Placeholder text: list the states that apply to your business.]
              To make a request, use the contact details below.
            </p>
          </LegalBlock>

          <LegalBlock title="10. Data security and retention">
            <p>
              We use reasonable administrative, technical and physical safeguards to protect personal information. We keep it only as
              long as needed for the purposes above and to meet legal, tax, financing and warranty record-keeping requirements.
            </p>
          </LegalBlock>

          <LegalBlock title="11. Children">
            <p>
              This website is not directed to children, and we do not knowingly collect personal information from children.
              [Placeholder text: have counsel set the age threshold.]
            </p>
          </LegalBlock>

          <LegalBlock title="12. Changes and contact">
            <p>
              We may update this policy from time to time. Changes take effect when posted, and the &ldquo;Last updated&rdquo; date
              above will change. For privacy questions or requests, contact us:
            </p>
            <LegalContact settings={settings} />
          </LegalBlock>
        </div>
      </section>
    </>
  );
}
