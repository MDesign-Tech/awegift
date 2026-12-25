import type { CategoryType, ProductType } from "../../../../type";
import { getCatalogCategories, getCatalogProducts } from "@/lib/firebase/catalogCache";
import {
  getCustomerFacingCategories,
  type CustomerCategory,
} from "@/lib/customerCategoryVisibility";
import DynamicFeaturedCategoriesView from "./DynamicFeaturedCategoriesView";

export default async function DynamicFeaturedCategories() {
  let categories: CustomerCategory[] = [];
  let loadFailed = false;

  try {
    const [allCategories, products] = await Promise.all([
      getCatalogCategories<CategoryType>(),
      getCatalogProducts<ProductType>(),
    ]);
    categories = getCustomerFacingCategories(allCategories, products, {
      featuredOnly: true,
      limit: 4,
    });
  } catch (error) {
    loadFailed = true;
    console.error("Error fetching homepage featured categories:", error);
  }

  if (loadFailed) return null;

  return <DynamicFeaturedCategoriesView categories={categories} />;
}
