'use client';

import { useState, type ChangeEvent } from "react";
import { BUCKET, storageUrl } from "@/lib/supabase";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

function safeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "-") || "signature-image";
}

export default function SignatureSettings({ initialPath }: { initialPath: string | null }) {
  const [signaturePath, setSignaturePath] = useState(initialPath);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setMessage("");
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Choose a JPEG, PNG, WebP, AVIF or GIF image.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("The signature image must be 10 MB or smaller.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const nextPath = `signature/${crypto.randomUUID()}-${safeFileName(file.name)}`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(nextPath, file, { upsert: false, contentType: file.type });
      if (uploadError) throw new Error(`Signature upload failed: ${uploadError.message}`);

      const { error: updateError } = await supabase
        .from("site_settings")
        .update({ signature_image_path: nextPath })
        .eq("id", 1);
      if (updateError) {
        const { error: cleanupError } = await supabase.storage.from(BUCKET).remove([nextPath]);
        const detail = cleanupError
          ? ` The uploaded file could not be cleaned up: ${cleanupError.message}`
          : "";
        throw new Error(`Could not save the signature setting: ${updateError.message}.${detail}`);
      }

      const previousPath = signaturePath;
      setSignaturePath(nextPath);
      setMessage("Signature image updated.");

      if (previousPath?.startsWith("signature/")) {
        const { error: removeError } = await supabase.storage.from(BUCKET).remove([previousPath]);
        if (removeError) {
          setMessage(`Signature updated, but the previous file could not be removed: ${removeError.message}`);
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Signature upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function removeSignature() {
    if (!signaturePath || busy) return;
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase
        .from("site_settings")
        .update({ signature_image_path: null })
        .eq("id", 1);
      if (updateError) throw new Error(`Could not remove the signature setting: ${updateError.message}`);

      const previousPath = signaturePath;
      setSignaturePath(null);
      setMessage("Text signature fallback is now shown.");

      if (previousPath.startsWith("signature/")) {
        const { error: removeError } = await supabase.storage.from(BUCKET).remove([previousPath]);
        if (removeError) {
          setMessage(`Text fallback is active, but the image file could not be removed: ${removeError.message}`);
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not remove the signature image.");
    } finally {
      setBusy(false);
    }
  }

  const previewUrl = storageUrl(signaturePath);

  return (
    <section className="max-w-2xl space-y-5">
      <div>
        <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
          Footer signature image
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
          Upload an image to replace the text signature. The original proportions are preserved;
          no crop or effects are applied. JPEG, PNG, WebP, AVIF and GIF are supported up to 10 MB.
        </p>
      </div>

      <div className="flex min-h-28 items-center justify-center rounded-[18px] border border-[var(--border)] bg-[var(--surface)] px-6 py-5">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Current signature preview"
            className="h-auto w-auto max-h-14 max-w-[180px] object-contain"
          />
        ) : (
          <span className="font-editorial text-2xl tracking-[-0.02em]">T. Joyeux Clement</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="btn-interactive btn-primary inline-flex cursor-pointer items-center justify-center rounded-full bg-[var(--button-bg)] px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[var(--button-fg)]">
          {busy ? "Uploading…" : signaturePath ? "Replace signature" : "Upload signature"}
          <input
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            className="sr-only"
            disabled={busy}
            onChange={handleSelect}
          />
        </label>

        {signaturePath && (
          <button
            type="button"
            onClick={removeSignature}
            disabled={busy}
            className="btn-interactive btn-secondary rounded-full border border-[var(--border)] px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[var(--muted)] disabled:opacity-60"
          >
            Use text fallback
          </button>
        )}
      </div>

      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {message && <p role="status" className="text-sm text-[var(--muted)]">{message}</p>}
    </section>
  );
}
