export interface ProductSuggestions {
  title: string;
  shortDescription: string;
  description: string;
  brand: string;
  category: string;
  tags: string[];
  colors: string[];
  materials: string[];
  productType: string;
  characteristics: string[];
  seoTitle: string;
  metaDescription: string;
  seoKeywords: string[];
  imageAltText: string;
}

const STRING_LIMITS: Record<keyof Pick<
  ProductSuggestions,
  | "title"
  | "shortDescription"
  | "description"
  | "brand"
  | "category"
  | "productType"
  | "seoTitle"
  | "metaDescription"
  | "imageAltText"
>, number> = {
  title: 200,
  shortDescription: 500,
  description: 5000,
  brand: 100,
  category: 100,
  productType: 100,
  seoTitle: 200,
  metaDescription: 500,
  imageAltText: 300,
};

const ARRAY_KEYS = ["tags", "colors", "materials", "characteristics", "seoKeywords"] as const;

export function isProductSuggestions(value: unknown): value is ProductSuggestions {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const result = value as Record<string, unknown>;
  return Object.entries(STRING_LIMITS).every(([key, limit]) =>
    typeof result[key] === "string" && result[key].length <= limit
  ) && ARRAY_KEYS.every((key) =>
    Array.isArray(result[key]) &&
    result[key].length <= 20 &&
    result[key].every((item) => typeof item === "string" && item.length <= 100)
  );
}
