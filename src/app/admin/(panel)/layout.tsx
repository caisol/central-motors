import { redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import AdminShell from "@/components/admin/AdminShell";
import { DEMO } from "@/lib/demo";

// Authed admin pages always render fresh (session + live data).
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  // Plain session read (not requireSession): the layout only renders, it never writes.
  const user = await getSession();
  if (!user) redirect("/admin/login");
  return (
    <AdminShell
      user={{ name: user.name, email: user.email, role: user.role }}
      demoContact={user.role === "VIEWER" ? DEMO.contact : undefined}
    >
      {children}
    </AdminShell>
  );
}
