import type { CategoryType, ProductType } from "../../../../type";
import { getCatalogCategories, getCatalogProducts } from "@/lib/firebase/catalogCache";
import { isProductAvailable } from "@/lib/productLimits";
import { isProductPubliclyVisible } from "@/lib/productPricing";
import DynamicFeaturedCategoriesView from "./DynamicFeaturedCategoriesView";

type FeaturedCategory = CategoryType & { productCount: number };

export default async function DynamicFeaturedCategories() {
  let categories: FeaturedCategory[] = [];
  let loadFailed = false;

  try {
    const [allCategories, products] = await Promise.all([
      getCatalogCategories<CategoryType>(),
      getCatalogProducts<ProductType>(),
    ]);
    const activeCounts = new Map<string, number>();

    for (const product of products) {
      if (!isProductPubliclyVisible(product) || !isProductAvailable(product)) continue;
      for (const name of new Set(product.categories || [])) {
        const key = name.trim().toLocaleLowerCase();
        if (key) activeCounts.set(key, (activeCounts.get(key) || 0) + 1);
      }
    }

    const seenNames = new Set<string>();
    const seenSlugs = new Set<string>();
      categories = allCategories.flatMap((category) => {
      const name = category.name.trim().toLocaleLowerCase();
      const slug = category.slug.trim().toLocaleLowerCase();
      if (
        category.isFeatured !== true ||
        !activeCounts.has(name) ||
        seenNames.has(name) ||
        seenSlugs.has(slug)
      ) {
        return [];
      }
      seenNames.add(name);
      seenSlugs.add(slug);
      return [{ ...category, productCount: activeCounts.get(name) || 0 }];
    });
  } catch (error) {
    loadFailed = true;
    console.error("Error fetching homepage featured categories:", error);
  }

  if (loadFailed) return null;

  return <DynamicFeaturedCategoriesView categories={categories} />;
}
