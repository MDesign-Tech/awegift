import { getMessages, type MessageTree } from "@/i18n/messages";
import type { ProductLocale } from "@/lib/product-localization";

type CategoryRecord = {
  id?: unknown;
  slug?: unknown;
  name?: unknown;
  localizedContent?: unknown;
};

const categoryAliases: Record<string, string> = {
  packaging: "packaging",
  "packaging and boxes": "packaging",
  "packaging materials": "packaging",
  invitations: "invitations",
  invitation: "invitations",
  signage: "signage",
  awards: "awards",
  "corporate gifts": "corporateGifts",
  "promotional materials": "promotionalMaterials",
  "marketing materials": "promotionalMaterials",
  "custom gifts": "customGifts",
  "personalized gifts": "customGifts",
  "wall art": "wallArt",
  "wall decor": "wallArt",
};

function normalizeIdentifier(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase();
}

function readLocalizedText(value: unknown, locale: ProductLocale): string | undefined {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return undefined;
  }
  const localized = (value as Record<string, unknown>)[locale];
  return typeof localized === "string" && localized.trim()
    ? localized.trim()
    : undefined;
}

function getCategoryTranslationKey(category: CategoryRecord): string | undefined {
  const candidates = [category.slug, category.name];
  for (const candidate of candidates) {
    if (typeof candidate === "string") {
      const key = categoryAliases[normalizeIdentifier(candidate)];
      if (key) return key;
    }
  }
  return undefined;
}

function getDictionaryText(
  messages: MessageTree,
  key: string | undefined,
): string | undefined {
  const categories = messages.Categories;
  if (typeof categories !== "object" || !key) return undefined;
  const value = categories[key];
  return typeof value === "string" && value.trim() ? value : undefined;
}

export function getLocalizedCategoryName(
  category: CategoryRecord,
  locale: ProductLocale,
): string {
  const localizedContent = category.localizedContent;
  if (typeof localizedContent === "object" && localizedContent !== null) {
    const localeContent = (localizedContent as Record<string, unknown>)[locale];
    if (typeof localeContent === "object" && localeContent !== null) {
      const localizedName = readLocalizedText(
        (localeContent as Record<string, unknown>).name,
        locale,
      );
      if (localizedName) return localizedName;
    }
  }

  // A plain `name` field is the English source label. Prefer the shared
  // category dictionary for its translation before falling back to English.
  const nameFromLocalizedField =
    typeof category.name === "object"
      ? readLocalizedText(category.name, locale)
      : undefined;
  if (nameFromLocalizedField) return nameFromLocalizedField;

  const key = getCategoryTranslationKey(category);
  const translated = getDictionaryText(getMessages(locale), key);
  if (translated) return translated;

  const englishContent =
    typeof localizedContent === "object" && localizedContent !== null
      ? (localizedContent as Record<string, unknown>).en
      : undefined;
  if (typeof englishContent === "object" && englishContent !== null) {
    const englishName = readLocalizedText(
      (englishContent as Record<string, unknown>).name,
      "en",
    );
    if (englishName) return englishName;
  }

  const englishName =
    readLocalizedText(category.name, "en") ??
    (typeof category.name === "string" ? category.name.trim() : "");
  if (englishName && englishName.length < 20) return englishName;
  if (typeof category.slug === "string" && category.slug.trim()) {
    return category.slug
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
  return getDictionaryText(getMessages(locale), "uncategorized") ?? "Uncategorized";
}
