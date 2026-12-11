import type { Metadata } from "next";

interface SEOOptions {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: "website" | "article";
  noindex?: boolean;
  nofollow?: boolean;
  locale?: "en" | "fr" | "rw";
}

const SITE_NAME = "AweGift";
export const SITE_URL = "https://aweegift.com";

export function getCanonicalUrl(path: string, override?: string): string {
  const fallback = new URL(path, SITE_URL).href;
  if (!override?.trim()) return fallback;
  try {
    const candidate = new URL(override, SITE_URL);
    return candidate.origin === SITE_URL ? candidate.href : fallback;
  } catch {
    return fallback;
  }
}
const DEFAULT_TITLE =
  "AweGift | Personalized Products, Printing & Branding in Rwanda";
const DEFAULT_DESCRIPTION =
  "Discover AweGift, your online showroom for personalized products, custom printing, branding materials, packaging, promotional products, corporate gifts and supplies in Rwanda. Explore products and order online.";
const DEFAULT_KEYWORDS = [
  "AweGift",
  "personalized products Rwanda",
  "printing Rwanda",
  "branding Rwanda",
  "corporate gifts Rwanda",
  "promotional products",
  "custom packaging",
];
const DEFAULT_IMAGE = "/og-image.svg";

export function generateSEO(options: SEOOptions = {}): Metadata {
  const {
    title = DEFAULT_TITLE,
    description = DEFAULT_DESCRIPTION,
    keywords = DEFAULT_KEYWORDS,
    image = DEFAULT_IMAGE,
    url,
    type = "website",
    noindex = false,
    nofollow = false,
    locale,
  } = options;

  const fullTitle = title.toLowerCase().includes(SITE_NAME.toLowerCase())
    ? title
    : `${title} | ${SITE_NAME}`;
  const imageUrl = new URL(image, SITE_URL).href;

  const metadata: Metadata = {
    title: fullTitle,
    description,
    keywords,
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    ...(url ? { alternates: { canonical: new URL(url, SITE_URL).href } } : {}),
    robots: {
      index: !noindex,
      follow: !nofollow,
      googleBot: {
        index: !noindex,
        follow: !nofollow,
        "max-image-preview": "large",
      },
    },
    openGraph: {
      title: fullTitle,
      description,
      siteName: SITE_NAME,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} - Personalized products, printing and branding in Rwanda`,
          type: imageUrl.endsWith(".svg") ? "image/svg+xml" : undefined,
        },
      ],
      ...(locale ? { locale: locale === "fr" ? "fr_RW" : locale === "rw" ? "rw_RW" : "en_RW" } : {}),
      type,
      ...(url ? { url: new URL(url, SITE_URL).href } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
  };

  return metadata;
}
