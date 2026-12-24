import test from "node:test";
import assert from "node:assert/strict";
import { normalizeProjectDisplaySize } from "./project-display-size.ts";

test("projects without a gallery size default to Auto", () => {
  assert.equal(normalizeProjectDisplaySize(null), "auto");
});

test("preserves Featured gallery size from Supabase", () => {
  assert.equal(normalizeProjectDisplaySize("featured"), "featured");
});

test("unknown gallery size values safely fall back to Auto", () => {
  assert.equal(normalizeProjectDisplaySize("large"), "auto");
});
