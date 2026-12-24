export type ProjectDisplaySize = "auto" | "featured";

export function normalizeProjectDisplaySize(value: unknown): ProjectDisplaySize {
  return value === "featured" ? "featured" : "auto";
}
