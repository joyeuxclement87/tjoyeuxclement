'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TbArrowDown, TbArrowUp, TbPlus, TbTrash } from "react-icons/tb";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import type { ExperienceEntry } from "@/types";

type ExperienceField = Exclude<keyof ExperienceEntry, "id">;

const fieldClass =
  "input-field w-full rounded-[14px] border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] hover:border-[var(--foreground)]/35";

function newEntry(): ExperienceEntry {
  return {
    id: crypto.randomUUID(),
    role: "",
    organization: "",
    period: "",
    location: "",
    description: "",
  };
}

export default function ExperienceSettings({
  initialEntries,
}: {
  initialEntries: ExperienceEntry[];
}) {
  const router = useRouter();
  const [entries, setEntries] = useState(initialEntries);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function updateEntry(id: string, field: ExperienceField, value: string) {
    setEntries((current) =>
      current.map((entry) => entry.id === id ? { ...entry, [field]: value } : entry)
    );
  }

  function moveEntry(index: number, offset: -1 | 1) {
    const destination = index + offset;
    if (destination < 0 || destination >= entries.length) return;
    setEntries((current) => {
      const next = [...current];
      [next[index], next[destination]] = [next[destination], next[index]];
      return next;
    });
  }

  async function saveEntries() {
    if (busy) return;
    setError("");
    setMessage("");

    const normalized = entries.map((entry) => ({
      ...entry,
      role: entry.role.trim(),
      organization: entry.organization.trim(),
      period: entry.period.trim(),
      location: entry.location.trim(),
      description: entry.description.trim(),
    }));
    const incomplete = normalized.findIndex(
      (entry) => !entry.role || !entry.period
    );
    if (incomplete !== -1) {
      setError(`Complete the role and dates for entry ${incomplete + 1}.`);
      return;
    }

    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: updateError } = await supabase
        .from("site_settings")
        .update({ experience_entries: normalized })
        .eq("id", 1)
        .select("id")
        .single();
      if (updateError) throw new Error(`Could not save work history: ${updateError.message}`);
      if (!data) throw new Error("Could not save work history: no site settings row was updated.");

      setEntries(normalized);
      try {
        const response = await fetch("/api/admin/revalidate", { method: "POST" });
        if (!response.ok) throw new Error(`Cache refresh returned ${response.status}`);
        setMessage("Work history saved.");
      } catch (cause) {
        console.error("Work history saved, but the public cache refresh failed:", cause);
        setMessage("Work history saved, but the public page cache could not be refreshed.");
      }
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save work history.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="max-w-4xl space-y-5" aria-labelledby="experience-settings-heading">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            id="experience-settings-heading"
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]"
          >
            Where I&apos;ve been
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
            Add roles, organizations, dates, and descriptions. Entries appear on the homepage in the order shown.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEntries((current) => [...current, newEntry()]);
            setError("");
            setMessage("");
          }}
          disabled={busy}
          className="btn-interactive btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em]"
        >
          <TbPlus className="h-4 w-4" aria-hidden="true" />
          Add entry
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-[18px] border border-dashed border-[var(--border)] px-5 py-8 text-sm text-[var(--muted)]">
          No work-history entries yet. Add an entry to show this section on your homepage.
        </p>
      ) : (
        <ol className="space-y-4">
          {entries.map((entry, index) => (
            <li key={entry.id} className="space-y-4 rounded-[18px] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--accent)]">
                  Entry {String(index + 1).padStart(2, "0")}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => moveEntry(index, -1)}
                    disabled={busy || index === 0}
                    aria-label={`Move entry ${index + 1} up`}
                    className="icon-circle inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] disabled:opacity-40"
                  >
                    <TbArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveEntry(index, 1)}
                    disabled={busy || index === entries.length - 1}
                    aria-label={`Move entry ${index + 1} down`}
                    className="icon-circle inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] disabled:opacity-40"
                  >
                    <TbArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntries((current) => current.filter((item) => item.id !== entry.id))}
                    disabled={busy}
                    aria-label={`Remove entry ${index + 1}`}
                    className="icon-circle inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-red-600 disabled:opacity-40 dark:text-red-400"
                  >
                    <TbTrash className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-medium text-[var(--muted)]">
                  Role / title
                  <input
                    required
                    maxLength={120}
                    value={entry.role}
                    onChange={(event) => updateEntry(entry.id, "role", event.target.value)}
                    className={fieldClass}
                    placeholder="Graphic designer"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-[var(--muted)]">
                  Dates
                  <input
                    required
                    maxLength={80}
                    value={entry.period}
                    onChange={(event) => updateEntry(entry.id, "period", event.target.value)}
                    className={fieldClass}
                    placeholder="2023 — Present"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-[var(--muted)]">
                  Organization <span className="font-normal">(optional)</span>
                  <input
                    maxLength={120}
                    value={entry.organization}
                    onChange={(event) => updateEntry(entry.id, "organization", event.target.value)}
                    className={fieldClass}
                    placeholder="Company or independent"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-[var(--muted)]">
                  Location <span className="font-normal">(optional)</span>
                  <input
                    maxLength={120}
                    value={entry.location}
                    onChange={(event) => updateEntry(entry.id, "location", event.target.value)}
                    className={fieldClass}
                    placeholder="Kigali, Rwanda"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-[var(--muted)] sm:col-span-2">
                  Description <span className="font-normal">(optional)</span>
                  <textarea
                    maxLength={500}
                    rows={3}
                    value={entry.description}
                    onChange={(event) => updateEntry(entry.id, "description", event.target.value)}
                    className={`${fieldClass} resize-y`}
                    placeholder="A short description of your work and impact."
                  />
                </label>
              </div>
            </li>
          ))}
        </ol>
      )}

      <button
        type="button"
        onClick={saveEntries}
        disabled={busy}
        className="btn-interactive btn-primary inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--button-bg)] px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[var(--button-fg)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "Saving…" : "Save work history"}
      </button>

      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      {message && <p role="status" className="text-sm text-[var(--muted)]">{message}</p>}
    </section>
  );
}
