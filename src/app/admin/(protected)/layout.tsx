import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/supabase-server";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminUser();
  if (!admin) {
    redirect("/admin/login?error=unauthorized");
  }

  return <AdminShell userEmail={admin.user.email || "Admin"}>{children}</AdminShell>;
}
