import type { ProductType, ProductVariation } from "../../type";

export type ProductPriceBounds = { min: number; max: number } | null;

type PriceLike = Pick<ProductType, "pricingType" | "price" | "priceRange" | "discount" | "variations" | "selectedVariationId">;

const nonNegative = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

export function getProductPriceBounds(
  product: Partial<PriceLike>,
  options: { includeDiscount?: boolean; variation?: ProductVariation } = {},
): ProductPriceBounds {
  if (product.pricingType === "request") return null;

  let min: number;
  let max: number;
  const selectedVariation = options.variation ?? product.variations?.find((variation) => variation.id === product.selectedVariationId);
  const pricedVariations = product.variations?.filter((variation) => Number.isFinite(Number(variation.price)) && Number(variation.price) >= 0) ?? [];
  if (selectedVariation?.price !== undefined) {
    min = max = nonNegative(selectedVariation.price);
  } else if (!options.variation && !product.selectedVariationId && pricedVariations.length > 0) {
    min = Math.min(...pricedVariations.map((variation) => nonNegative(variation.price)));
    max = Math.max(...pricedVariations.map((variation) => nonNegative(variation.price)));
  } else if (product.pricingType === "range" && product.priceRange) {
    min = nonNegative(product.priceRange.min);
    max = nonNegative(product.priceRange.max, min);
  } else {
    min = max = nonNegative(product.price);
  }

  if (options.includeDiscount !== false) {
    const discount = Math.min(nonNegative(product.discount), min);
    min -= discount;
    max -= discount;
  }
  return { min, max };
}

export function getProductUnitPrice(
  product: Partial<PriceLike>,
  variation?: ProductVariation,
): number | null {
  const bounds = getProductPriceBounds(product, { variation });
  return bounds && bounds.min === bounds.max ? bounds.min : null;
}

export function formatProductPriceLabel(product: Partial<PriceLike>): string {
  const bounds = getProductPriceBounds(product);
  if (!bounds) return "Price on Request";
  return bounds.min === bounds.max
    ? String(bounds.min)
    : `${bounds.min} – ${bounds.max}`;
}

export function getProductSortPrice(product: Partial<PriceLike>, edge: "min" | "max" = "min"): number {
  const bounds = getProductPriceBounds(product);
  return bounds ? bounds[edge] : Number.POSITIVE_INFINITY;
}

export function productMatchesPriceRange(
  product: Partial<PriceLike>,
  minPrice: number,
  maxPrice: number,
): boolean {
  const bounds = getProductPriceBounds(product);
  return Boolean(bounds && bounds.max >= minPrice && bounds.min <= maxPrice);
}

export function getEffectiveProductStatus(
  product: Partial<Pick<ProductType, "productStatus" | "visibility" | "isActive" | "publishDate">>,
  now = Date.now(),
): "draft" | "published" | "scheduled" | "unpublished" | "archived" {
  const status = product.productStatus;
  if (status === "archived") return "archived";
  if (status === "draft") return "draft";
  if (status === "unpublished" || product.visibility === "private" || product.visibility === "hidden" || product.isActive === false) {
    return "unpublished";
  }
  const publishTime = product.publishDate ? Date.parse(product.publishDate) : Number.NaN;
  if (status === "scheduled") {
    if (Number.isFinite(publishTime) && publishTime > now) return "scheduled";
    return Number.isFinite(publishTime) && publishTime <= now ? "published" : "unpublished";
  }
  if (Number.isFinite(publishTime) && publishTime > now) return "scheduled";
  return "published";
}

export function isProductPubliclyVisible(
  product: Partial<Pick<ProductType, "productStatus" | "visibility" | "isActive" | "publishDate">>,
  now = Date.now(),
): boolean {
  return getEffectiveProductStatus(product, now) === "published";
}
