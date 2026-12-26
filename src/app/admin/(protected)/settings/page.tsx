import { getAdminUser } from "@/lib/supabase-server";
import SignatureSettings from "@/components/admin/SignatureSettings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await getAdminUser();
  if (!admin) return null;

  const { data, error } = await admin.supabase
    .from("site_settings")
    .select("signature_image_path")
    .eq("id", 1)
    .single();

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
          Site settings
        </p>
        <h1 className="mt-2 font-editorial text-4xl sm:text-5xl tracking-[-0.02em] leading-none">
          Personal <em className="italic">signature.</em>
        </h1>
      </div>

      {error || !data ? (
        <p role="alert" className="p-4 border border-red-500/40 text-sm text-red-600 dark:text-red-400">
          Failed to load the signature setting: {error?.message ?? "No site settings row was found."}
          {" "}Apply the `20260101000400_site_signature.sql` migration if this setting is not set up yet.
        </p>
      ) : (
        <SignatureSettings
          initialPath={
            typeof data.signature_image_path === "string"
              ? data.signature_image_path
              : null
          }
        />
      )}
    </div>
  );
}
