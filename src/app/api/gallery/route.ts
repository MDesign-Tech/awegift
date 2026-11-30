import { NextRequest, NextResponse } from "next/server";
import { getCatalogProducts } from "@/lib/firebase/catalogCache";
import { databaseFailureMessage, databaseFailureStatus, getDatabaseFailureKind } from "@/lib/firebase/errorHandling";
import { isProductPubliclyVisible } from "@/lib/productPricing";

export async function GET(request: NextRequest) {
  try {
    const products = await getCatalogProducts<Record<string, unknown>>();

    // Extract all images from all products
    const allImages: string[] = [];
    products.filter((product) => isProductPubliclyVisible(product as any)).forEach(product => {
      if (product.images && Array.isArray(product.images)) {
        allImages.push(...product.images);
      }
    });

    return NextResponse.json({
      images: allImages
    });
  } catch (error) {
    console.error("Error fetching gallery images:", error);
    const kind = getDatabaseFailureKind(error);
    return NextResponse.json(
      { error: kind === "other" ? "Internal Server Error" : databaseFailureMessage(kind) },
      { status: kind === "other" ? 500 : databaseFailureStatus(kind) }
    );
  }
}
