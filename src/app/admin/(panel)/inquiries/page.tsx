import { listInquiries, inquiryCounts } from "@/server/services/leadService";
import { getSettings, getEmailConfig } from "@/server/services/settingsService";
import { getSession } from "@/server/auth";
import { can, canPreview } from "@/server/rbac";
import InquiriesClient from "./InquiriesClient";

export default async function InquiriesPage() {
  const [counts, data, session, site, emailCfg] = await Promise.all([
    inquiryCounts(),
    listInquiries({ page: 1 }),
    getSession(),
    getSettings(),
    getEmailConfig(),
  ]);

  const items = data.items.map((s) => ({
    id: s.id,
    kind: s.kind,
    name: s.name ?? "Website visitor",
    email: s.email ?? "",
    phone: s.phone ?? "",
    message: s.message ?? "",
    productSlug: s.productSlug ?? "",
    status: s.status,
    createdAt: s.createdAt.toISOString(),
  }));

  return (
    <InquiriesClient
      initialItems={items}
      initialHasMore={data.page < data.pages}
      counts={counts}
      canManage={session ? canPreview(session.role, "inquiry.manage") : false}
      dealerName={site.siteName || emailCfg.fromName || "[Dealership Name]"}
      fromEmail={emailCfg.fromEmail}
    />
  );
}
