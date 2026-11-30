export const THEME_STORAGE_KEY = "awegift-theme-preference";
export const DEFAULT_THEME_PREFERENCE: ThemePreference = "light";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export function parseThemePreference(value: unknown): ThemePreference {
  return value === "light" || value === "dark" || value === "system" ? value : DEFAULT_THEME_PREFERENCE;
}

export function resolveThemePreference(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === "system") return systemPrefersDark ? "dark" : "light";
  return preference;
}

export function applyThemePreference(
  preference: ThemePreference,
  systemPrefersDark: boolean,
  root: HTMLElement,
): ResolvedTheme {
  const resolved = resolveThemePreference(preference, systemPrefersDark);
  root.dataset.theme = preference;
  root.classList.toggle("dark", resolved === "dark");
  root.classList.toggle("light", resolved === "light");
  root.style.colorScheme = resolved;
  return resolved;
}
