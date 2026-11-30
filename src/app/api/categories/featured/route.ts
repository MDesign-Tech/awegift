import { NextRequest, NextResponse } from "next/server";
import { CategoryType } from "../../../../../type";
import { isProductAvailable } from "@/lib/productLimits";
import { getCatalogCategories, getCatalogProducts } from "@/lib/firebase/catalogCache";
import { databaseFailureMessage, databaseFailureStatus, getDatabaseFailureKind } from "@/lib/firebase/errorHandling";
import { isProductPubliclyVisible } from "@/lib/productPricing";

export async function GET(request: NextRequest) {
  try {
    const [categories, products] = await Promise.all([
      getCatalogCategories<CategoryType>(),
      getCatalogProducts<Record<string, any>>(),
    ]);
    const activeCategories = new Map<string, number>();
    for (const product of products) {
      const available = isProductPubliclyVisible(product) && isProductAvailable(product);
      if (!available || !Array.isArray(product.categories)) continue;
      for (const name of new Set(product.categories)) {
        if (typeof name !== "string") continue;
        const key = name.trim().toLocaleLowerCase();
        if (key) activeCategories.set(key, (activeCategories.get(key) || 0) + 1);
      }
    }

    const uniqueCategories = new Map<string, CategoryType>();
    const seenCategoryNames = new Set<string>();
    for (const category of categories) {
      const key = category.name.trim().toLocaleLowerCase();
      const count = activeCategories.get(key) || 0;
      if (
        category.isFeatured === true &&
        count > 0 &&
        !uniqueCategories.has(category.slug.trim().toLocaleLowerCase()) &&
        !seenCategoryNames.has(key)
      ) {
        uniqueCategories.set(category.slug.trim().toLocaleLowerCase(), {
          ...category,
          productCount: count,
        });
        seenCategoryNames.add(key);
      }
    }
    return NextResponse.json([...uniqueCategories.values()]);
  } catch (error) {
    console.error("Error fetching featured categories:", error);
    const kind = getDatabaseFailureKind(error);
    return NextResponse.json(
      { error: kind === "other" ? "Internal Server Error" : databaseFailureMessage(kind) },
      { status: kind === "other" ? 500 : databaseFailureStatus(kind) }
    );
  }
}
