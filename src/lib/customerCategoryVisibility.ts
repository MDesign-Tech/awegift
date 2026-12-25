import type { CategoryType, ProductType } from "../../type";
import { isProductPubliclyVisible } from "./productPricing";

export type ProductCategoryRelations = Pick<
  Partial<ProductType>,
  "categories" | "productStatus" | "visibility" | "isActive" | "publishDate"
>;

export type CustomerCategory = CategoryType & { productCount: number };

const normalize = (value: string) => value.trim().toLocaleLowerCase();

/** Keep customer-facing categories aligned with products exposed by the public catalog. */
export function getCustomerFacingCategories(
  categories: readonly CategoryType[],
  products: readonly ProductCategoryRelations[],
  options: { featuredOnly?: boolean; limit?: number } = {},
): CustomerCategory[] {
  const productCounts = new Map<string, number>();

  for (const product of products) {
    if (!isProductPubliclyVisible(product) || !Array.isArray(product.categories)) continue;

    // A product assigned to the same category more than once still counts once.
    const assignedNames = new Set(
      product.categories
        .filter((name): name is string => typeof name === "string")
        .map(normalize)
        .filter(Boolean),
    );
    for (const name of assignedNames) {
      productCounts.set(name, (productCounts.get(name) || 0) + 1);
    }
  }

  const seenNames = new Set<string>();
  const seenSlugs = new Set<string>();
  const visibleCategories: CustomerCategory[] = [];

  for (const category of categories) {
    if (typeof category.name !== "string" || typeof category.slug !== "string") continue;
    const name = normalize(category.name);
    const slug = normalize(category.slug);
    const productCount = productCounts.get(name) || 0;

    if (
      !name ||
      !slug ||
      productCount < 1 ||
      (options.featuredOnly && category.isFeatured !== true) ||
      seenNames.has(name) ||
      seenSlugs.has(slug)
    ) {
      continue;
    }

    seenNames.add(name);
    seenSlugs.add(slug);
    visibleCategories.push({ ...category, productCount });
  }

  return options.limit === undefined
    ? visibleCategories
    : visibleCategories.slice(0, Math.max(0, options.limit));
}
