import { getAdminUser } from "@/lib/supabase-server";
import SignatureSettings from "@/components/admin/SignatureSettings";
import ExperienceSettings from "@/components/admin/ExperienceSettings";
import { parseExperienceEntries } from "@/lib/experience";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await getAdminUser();
  if (!admin) return null;

  const [signatureResult, experienceResult] = await Promise.all([
    admin.supabase
      .from("site_settings")
      .select("signature_image_path")
      .eq("id", 1)
      .single(),
    admin.supabase
      .from("site_settings")
      .select("experience_entries")
      .eq("id", 1)
      .single(),
  ]);

  let experienceEntries = null;
  let experienceError = experienceResult.error?.message ?? null;
  if (!experienceError && experienceResult.data) {
    try {
      experienceEntries = parseExperienceEntries(experienceResult.data.experience_entries);
    } catch (cause) {
      experienceError = cause instanceof Error ? cause.message : "Invalid work-history data.";
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
          Site settings
        </p>
        <h1 className="mt-2 font-editorial text-4xl sm:text-5xl tracking-[-0.02em] leading-none">
          Site <em className="italic">content.</em>
        </h1>
      </div>

      {signatureResult.error || !signatureResult.data ? (
        <p role="alert" className="rounded-[18px] p-4 border border-red-500/40 text-sm text-red-600 dark:text-red-400">
          Failed to load the signature setting: {signatureResult.error?.message ?? "No site settings row was found."}
          {" "}Apply the `20260101000400_site_signature.sql` migration if this setting is not set up yet.
        </p>
      ) : (
        <SignatureSettings
          initialPath={
            typeof signatureResult.data.signature_image_path === "string"
              ? signatureResult.data.signature_image_path
              : null
          }
        />
      )}

      <div className="border-t border-[var(--border)] pt-8">
        {experienceError || !experienceEntries ? (
          <p role="alert" className="max-w-3xl rounded-[18px] border border-red-500/40 p-4 text-sm text-red-600 dark:text-red-400">
            Failed to load work-history settings: {experienceError ?? "No site settings row was found."}
            {" "}Apply the `20260101000700_experience_entries.sql` migration if this setting is not set up yet.
          </p>
        ) : (
          <ExperienceSettings initialEntries={experienceEntries} />
        )}
      </div>
    </div>
  );
}
