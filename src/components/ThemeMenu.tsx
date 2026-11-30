"use client";

import { FiMonitor, FiMoon, FiSun } from "react-icons/fi";
import ThemeSelector from "@/components/ThemeSelector";
import { useTheme } from "@/contexts/ThemeContext";

export default function ThemeMenu() {
  const { theme } = useTheme();
  const Icon = theme === "dark" ? FiMoon : theme === "light" ? FiSun : FiMonitor;

  return (
    <details className="group relative">
      <summary className="flex min-h-9 cursor-pointer list-none items-center gap-1.5 rounded-md px-2 text-xs font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 [&::-webkit-details-marker]:hidden">
        <Icon aria-hidden="true" className="h-4 w-4" />
        <span>Theme</span>
      </summary>
      <div
        className="absolute right-0 top-full z-[120] mt-2 w-[min(17rem,calc(100vw-2rem))] rounded-xl border border-gray-200 bg-white p-3 text-gray-900 shadow-xl dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("button")) {
            event.currentTarget.parentElement?.removeAttribute("open");
          }
        }}
      >
        <ThemeSelector />
      </div>
    </details>
  );
}
