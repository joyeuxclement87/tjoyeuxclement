import { cache } from "react";
import type { ExperienceEntry } from "@/types";
import { fetchSiteExperienceEntries, isSupabaseConfigured } from "@/lib/supabase";

export type ExperienceStatus = "ok" | "unconfigured" | "error";

export interface ExperienceResult {
  entries: ExperienceEntry[];
  status: ExperienceStatus;
}

function parseExperienceEntries(value: unknown): ExperienceEntry[] {
  if (!Array.isArray(value)) throw new Error("Experience entries must be an array");

  const ids = new Set<string>();
  return value.map((entry, index) => {
    if (typeof entry !== "object" || entry === null) {
      throw new Error(`Experience entry ${index + 1} is invalid`);
    }

    const fields = ["id", "role", "organization", "period", "location", "description"] as const;
    for (const field of fields) {
      if (typeof entry[field] !== "string") {
        throw new Error(`Experience entry ${index + 1} has an invalid ${field}`);
      }
    }

    if (!entry.id.trim() || !entry.role.trim() || !entry.period.trim()) {
      throw new Error(`Experience entry ${index + 1} is missing required content`);
    }
    if (ids.has(entry.id)) throw new Error(`Experience entry ${index + 1} has a duplicate ID`);
    ids.add(entry.id);

    return {
      id: entry.id,
      role: entry.role,
      organization: entry.organization,
      period: entry.period,
      location: entry.location,
      description: entry.description,
    };
  });
}

export const getExperienceResult = cache(async (): Promise<ExperienceResult> => {
  if (!isSupabaseConfigured) return { entries: [], status: "unconfigured" };

  try {
    const value = await fetchSiteExperienceEntries();
    return { entries: parseExperienceEntries(value), status: "ok" };
  } catch (cause) {
    console.error("Failed to load work-history entries from Supabase:", cause);
    return { entries: [], status: "error" };
  }
});

export { parseExperienceEntries };
