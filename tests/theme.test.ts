import assert from "node:assert/strict";
import test from "node:test";
import { parseThemePreference, resolveThemePreference } from "../src/lib/theme";

test("theme preference parser accepts stored values and defaults to light", () => {
  assert.equal(parseThemePreference("light"), "light");
  assert.equal(parseThemePreference("dark"), "dark");
  assert.equal(parseThemePreference("system"), "system");
  assert.equal(parseThemePreference("dark-mode"), "light");
  assert.equal(parseThemePreference(null), "light");
});

test("light and dark preferences override the device while system follows it", () => {
  assert.equal(resolveThemePreference("light", true), "light");
  assert.equal(resolveThemePreference("dark", false), "dark");
  assert.equal(resolveThemePreference("system", true), "dark");
  assert.equal(resolveThemePreference("system", false), "light");
});
