export type ProductLocale = 'en' | 'fr' | 'rw';

type ProductContent = {
  name?: string;
  title?: string;
  description?: string;
};

/**
 * Reads optional locale content when it is added to a product record, while
 * retaining the existing English fields as a non-destructive fallback.
 */
export function getLocalizedProductText<T extends Record<string, unknown>>(
  product: T,
  locale: ProductLocale,
  field: 'name' | 'title' | 'description'
): string {
  const localized = product.localizedContent as Record<string, ProductContent> | undefined;
  const translated = localized?.[locale]?.[field];
  if (typeof translated === 'string' && translated.trim()) return translated;

  const sourceField = field === 'name' ? 'name' : field;
  const source = product[sourceField];
  if (typeof source === 'string') return source;
  if (field === 'name' && typeof product.title === 'string') return product.title;
  if (field === 'title' && typeof product.name === 'string') return product.name;
  return '';
}
