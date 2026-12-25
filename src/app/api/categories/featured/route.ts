import { NextResponse } from "next/server";
import type { CategoryType, ProductType } from "../../../../../type";
import { getCatalogCategories, getCatalogProducts } from "@/lib/firebase/catalogCache";
import { databaseFailureMessage, databaseFailureStatus, getDatabaseFailureKind } from "@/lib/firebase/errorHandling";
import { getCustomerFacingCategories } from "@/lib/customerCategoryVisibility";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [categories, products] = await Promise.all([
      getCatalogCategories<CategoryType>(),
      getCatalogProducts<ProductType>(),
    ]);
    return NextResponse.json(
      getCustomerFacingCategories(categories, products, { featuredOnly: true }),
    );
  } catch (error) {
    console.error("Error fetching featured categories:", error);
    const kind = getDatabaseFailureKind(error);
    return NextResponse.json(
      { error: kind === "other" ? "Internal Server Error" : databaseFailureMessage(kind) },
      { status: kind === "other" ? 500 : databaseFailureStatus(kind) }
    );
  }
}
