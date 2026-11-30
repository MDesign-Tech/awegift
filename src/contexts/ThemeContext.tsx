"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  applyThemePreference,
  DEFAULT_THEME_PREFERENCE,
  parseThemePreference,
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type ThemePreference,
} from "@/lib/theme";

interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Keep server and initial client renders identical. The head bootstrap sets
  // the correct root class before paint; this state hydrates from localStorage.
  const [theme, setThemeState] = useState<ThemePreference>(DEFAULT_THEME_PREFERENCE);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
  const preferenceRef = useRef<ThemePreference>(DEFAULT_THEME_PREFERENCE);

  const commitTheme = useCallback((preference: ThemePreference) => {
    preferenceRef.current = preference;
    setThemeState(preference);
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setResolvedTheme(applyThemePreference(preference, systemDark, document.documentElement));
  }, []);

  const setTheme = useCallback((preference: ThemePreference) => {
    const normalized = parseThemePreference(preference);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch {
      // The live theme still changes when storage is unavailable.
    }
    commitTheme(normalized);
  }, [commitTheme]);

  useEffect(() => {
    let storedPreference: ThemePreference = DEFAULT_THEME_PREFERENCE;
    try {
      storedPreference = parseThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      // Private browsing or storage restrictions fall back to light mode.
    }
    commitTheme(storedPreference);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemChange = (event: MediaQueryListEvent) => {
      if (preferenceRef.current === "system") {
        setResolvedTheme(applyThemePreference("system", event.matches, document.documentElement));
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY || event.key === null) {
        commitTheme(parseThemePreference(event.key === null ? null : event.newValue));
      }
    };

    media.addEventListener("change", handleSystemChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      media.removeEventListener("change", handleSystemChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, [commitTheme]);

  const value = useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
