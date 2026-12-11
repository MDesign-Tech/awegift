"use client";

import { FiMonitor, FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "@/contexts/ThemeContext";
import type { ThemePreference } from "@/lib/theme";
import { useTranslations } from "next-intl";

export default function ThemeSelector({ className = "" }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const t = useTranslations("Common");
  const options: Array<{ value: ThemePreference; label: string; Icon: typeof FiSun }> = [
    { value: "light", label: t("light"), Icon: FiSun },
    { value: "dark", label: t("dark"), Icon: FiMoon },
    { value: "system", label: t("system"), Icon: FiMonitor },
  ];

  return (
    <fieldset className={`min-w-0 ${className}`}>
      <legend className="mb-2 text-xs font-semibold text-gray-600 dark:text-gray-300">{t("appearance")}</legend>
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1 dark:border-gray-700 dark:bg-gray-900" aria-label="Color theme">
        {options.map(({ value, label, Icon }) => {
          const selected = theme === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => setTheme(value)}
              className={`flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-color ${selected ? "bg-theme-color text-white shadow-sm" : "text-gray-700 hover:bg-white hover:text-gray-950 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"}`}
            >
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
