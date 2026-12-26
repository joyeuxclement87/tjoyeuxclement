'use client';

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { isSupabaseConfigured, storageUrl } from "@/lib/supabase";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

export default function Footer() {
  const year = new Date().getFullYear();
  const [signaturePath, setSignaturePath] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    async function loadSignature() {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase
          .from("site_settings")
          .select("signature_image_path")
          .eq("id", 1)
          .maybeSingle();
        if (error) throw error;
        if (active) {
          setSignaturePath(
            typeof data?.signature_image_path === "string"
              ? data.signature_image_path
              : null
          );
        }
      } catch (cause) {
        console.error("Failed to load the footer signature setting:", cause);
      }
    }

    void loadSignature();
    return () => {
      active = false;
    };
  }, []);

  const signatureUrl = storageUrl(signaturePath);

  return (
    <footer className="bg-[var(--surface)] text-[var(--foreground)] transition-colors duration-300">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center px-6 py-12 text-center sm:px-10 sm:py-16 lg:px-14 xl:px-20">
        {signatureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={signatureUrl}
            alt={`${SITE.name} signature`}
            className="h-auto w-auto max-h-14 max-w-[190px] object-contain"
            onError={() => setSignaturePath(null)}
          />
        ) : (
          <p className="font-editorial text-[1.75rem] leading-none tracking-[-0.03em] sm:text-[2rem]">
            {SITE.name}
          </p>
        )}
        <p className="mt-3 text-xs tracking-[0.02em] text-[var(--muted)]">
          Curiosity sparks ideas. Care brings them to life.
        </p>

        <p className="mt-7 text-xs text-[var(--muted)]">
          © {year} {SITE.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
