import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "../components/Providers";
import { generateSEO, SITE_URL } from "@/lib/seo";
import { getLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import InternationalizationProvider, { type Locale } from "@/components/InternationalizationProvider";

const baseMetadata = generateSEO({
  title: "AweGift | Personalized Products, Printing & Branding in Rwanda",
  description:
    "Discover AweGift, your online showroom for personalized products, custom printing, branding materials, packaging, promotional products, corporate gifts and supplies in Rwanda. Explore products and order online.",

  keywords: [
    "AweGift",
    "personalized products Rwanda",
    "custom printing Rwanda",
    "branding materials Rwanda",
    "promotional products",
    "corporate gifts Rwanda",
    "custom packaging",
    "Rwandan business supplies",
  ],
  image: "/og-image.svg",
  url: "/",
});

export const metadata: Metadata = {
  ...baseMetadata,
  alternates: { canonical: "/en", languages: { en: "/en", fr: "/fr", rw: "/rw" } },
  metadataBase: new URL(SITE_URL),
  applicationName: "AweGift",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1.0,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requestedLocale = await getLocale();
  const locale = hasLocale(routing.locales, requestedLocale)
    ? requestedLocale
    : routing.defaultLocale;
  return (
    <html lang={locale} data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => {
              const root = document.documentElement;
              let preference = "light";
              try {
                const saved = localStorage.getItem("awegift-theme-preference");
                if (saved === "light" || saved === "dark" || saved === "system") preference = saved;
              } catch {}
              const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
              const resolved = preference === "system" ? (prefersDark ? "dark" : "light") : preference;
              root.dataset.theme = preference;
              root.classList.toggle("dark", resolved === "dark");
              root.classList.toggle("light", resolved === "light");
              root.style.colorScheme = resolved;
            })();`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <InternationalizationProvider initialLocale={locale as Locale}>
          <Providers>{children}</Providers>
        </InternationalizationProvider>
      </body>
    </html>
  );
}
