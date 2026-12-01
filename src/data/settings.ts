import type { Settings } from "./types";

/**
 * Dealership identity: PLACEHOLDERS for the demo template.
 * Phones use the 555-0100..0199 block, which is reserved for fiction in every US area code.
 * Emails and social links use example.com (reserved by RFC 2606, never delivers).
 * Key names are kept from the original schema so existing DB rows and the admin keep working:
 *   phone = main line · uan = sales · tel = parts · servicePhone = service · warrantyPhone = collision center.
 */
export const settings: Settings = {
  siteName: "[Dealership Name]",
  tagline: "Luxury Multi-Brand Dealership · BMW · Mercedes-Benz · Audi · Lexus",
  address: "1200 Harbor Point Blvd, New York, NY 10019", // fictional street, demo only
  phone: "(212) 555-0100",
  uan: "(212) 555-0110",
  tel: "(212) 555-0130",
  telType: "phone",
  fax: "(212) 555-0150",
  email: "info@example.com",
  email2: "sales@example.com",
  servicePhone: "(212) 555-0120",
  warrantyPhone: "(212) 555-0140",
  facebook: "example.com/facebook",
  instagram: "example.com/instagram",
  youtube: "example.com/youtube",
  theme: "classic",
  themeSwitcher: true,
};
