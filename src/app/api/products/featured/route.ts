import { NextRequest, NextResponse } from "next/server";
import { ProductType } from "../../../../../type";
import { getCatalogProducts } from "@/lib/firebase/catalogCache";
import { databaseFailureMessage, databaseFailureStatus, getDatabaseFailureKind } from "@/lib/firebase/errorHandling";
import { isProductPubliclyVisible } from "@/lib/productPricing";

export async function GET(request: NextRequest) {
  try {
    // Allow public browsing (no auth needed for GET)
    const { searchParams } = new URL(request.url);

    const limitParam = parseInt(searchParams.get("limit") || "20");
    const offsetParam = parseInt(searchParams.get("offset") || "0");

    const allProducts = await getCatalogProducts<ProductType>();

    // Filter for active and featured products
    const featuredProducts = allProducts.filter(
      (product) => isProductPubliclyVisible(product) && product.isFeatured === true
    );

    // Total number of matched products
    const totalCount = featuredProducts.length;

    const products = limitParam === 0
      ? featuredProducts
      : featuredProducts.slice(offsetParam, offsetParam + limitParam);

    return NextResponse.json({
      products,
      total: totalCount,
      hasMore: limitParam === 0 ? false : totalCount > offsetParam + limitParam,
    });
  } catch (error) {
    console.error("Error fetching featured products:", error);
    const kind = getDatabaseFailureKind(error);
    return NextResponse.json(
      { error: kind === "other" ? "Internal Server Error" : databaseFailureMessage(kind) },
      { status: kind === "other" ? 500 : databaseFailureStatus(kind) }
    );
  }
}
