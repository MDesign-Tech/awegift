export type ProductLocale = 'en' | 'fr' | 'rw';

export function getProductLocale(locale: string): ProductLocale {
  return locale === 'fr' || locale === 'rw' ? locale : 'en';
}

type ProductContent = {
  name?: string;
  title?: string;
  description?: string;
};

export function getLocalizedProductText(
  product: object,
  locale: ProductLocale,
  field: 'name' | 'title' | 'description'
): string {
  const record = product as Record<string, unknown>;
  const localized = record.localizedContent;
  const localeContent =
    typeof localized === 'object' && localized !== null
      ? (localized as Record<string, ProductContent>)[locale]
      : undefined;
  const fieldAliases = field === 'title' ? ['title', 'name'] : [field];

  for (const alias of fieldAliases) {
    const translated = localeContent?.[alias as keyof ProductContent];
    if (typeof translated === 'string' && translated.trim()) {
      return translated.trim();
    }
  }

  for (const alias of fieldAliases) {
    const nestedValue = record[alias];
    if (typeof nestedValue === 'object' && nestedValue !== null) {
      const translated = (nestedValue as Record<string, unknown>)[locale];
      if (typeof translated === 'string' && translated.trim()) {
        return translated.trim();
      }
    }
  }

  const englishContent =
    typeof localized === 'object' && localized !== null
      ? (localized as Record<string, ProductContent>).en
      : undefined;
  for (const alias of fieldAliases) {
    const english = englishContent?.[alias as keyof ProductContent];
    if (typeof english === 'string' && english.trim()) return english.trim();
  }

  const sourceFields =
    field === 'title'
      ? ['title', 'name']
      : field === 'name'
        ? ['name', 'title']
        : ['description'];
  for (const sourceField of sourceFields) {
    const source = record[sourceField];
    if (typeof source === 'string' && source.trim()) return source.trim();
    if (typeof source === 'object' && source !== null) {
      const english = (source as Record<string, unknown>).en;
      if (typeof english === 'string' && english.trim()) return english.trim();
    }
  }

  return '';
}
