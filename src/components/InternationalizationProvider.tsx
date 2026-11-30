"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getMessages } from "@/i18n/messages";

export type Locale = "en" | "fr" | "rw";

const LanguageContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
} | null>(null);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within InternationalizationProvider");
  }
  return context;
}

export default function InternationalizationProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const [locale, setLocale] = useState(initialLocale);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const changeLocale = useCallback((nextLocale: Locale) => {
    if (nextLocale === locale) return;

    document.cookie = `NEXT_LOCALE=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
    setLocale(nextLocale);

    const pathWithoutLocale = pathname.replace(/^\/(en|fr|rw)(?=\/|$)/, "");
    const localizedPath = `/${nextLocale}${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`;
    router.replace(`${localizedPath}${window.location.search}${window.location.hash}`, {
      scroll: false,
    });
  }, [locale, pathname, router]);

  return (
    <LanguageContext.Provider value={{ locale, setLocale: changeLocale }}>
      <NextIntlClientProvider locale={locale} messages={getMessages(locale)}>
        {children}
      </NextIntlClientProvider>
    </LanguageContext.Provider>
  );
}
