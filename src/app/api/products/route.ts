import { NextRequest, NextResponse } from "next/server";
import type { CategoryType, ProductType } from "../../../../type";
import { getCatalogProducts } from "@/lib/firebase/catalogCache";
import { getCatalogCategories } from "@/lib/firebase/catalogCache";
import { databaseFailureMessage, databaseFailureStatus, getDatabaseFailureKind } from "@/lib/firebase/errorHandling";
import { getCustomerFacingCategories } from "@/lib/customerCategoryVisibility";
import { getProductPriceBounds, getProductSortPrice, isProductPubliclyVisible, productMatchesPriceRange } from "@/lib/productPricing";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsedLimit = Number.parseInt(searchParams.get("limit") || "20", 10);
    const parsedOffset = Number.parseInt(searchParams.get("offset") || "0", 10);
    const limitParam = Number.isFinite(parsedLimit) ? Math.max(0, parsedLimit) : 20;
    const offsetParam = Number.isFinite(parsedOffset) ? Math.max(0, parsedOffset) : 0;
    const searchQuery = searchParams.get("q")?.trim().toLowerCase();
    const categorySlugs = searchParams
      .getAll("category")
      .map((category) => category.trim())
      .filter(Boolean);
    const rawMinPrice = searchParams.get("min_price") ?? searchParams.get("minPrice");
    const rawMaxPrice = searchParams.get("max_price") ?? searchParams.get("maxPrice");
    const minPriceParam = rawMinPrice === null ? 0 : Number(rawMinPrice);
    const maxPriceParam = rawMaxPrice === null ? Number.POSITIVE_INFINITY : Number(rawMaxPrice);
    const hasMinPrice = rawMinPrice !== null && Number.isFinite(minPriceParam);
    const hasMaxPrice = rawMaxPrice !== null && Number.isFinite(maxPriceParam);

    const [allProducts, categories] = await Promise.all([
      getCatalogProducts<ProductType>(),
      categorySlugs.length ? getCatalogCategories<CategoryType>() : Promise.resolve([]),
    ]);
    const visibleProducts = allProducts.filter((product) => isProductPubliclyVisible(product));
    const visibleCategories = getCustomerFacingCategories(categories, allProducts);
    let filteredProducts = visibleProducts;
    if (searchQuery) {
      filteredProducts = filteredProducts.filter((product) =>
        [product.title, product.brand, product.description, product.shortDescription, product.slug, product.sku,
          ...(product.categories || []), ...(product.tags || [])].some(
          (value) => typeof value === "string" && value.toLowerCase().includes(searchQuery)
        )
      );
    }

    if (categorySlugs.length > 0) {
      const categoryFilters = categorySlugs.map((selected) =>
        visibleCategories.find((category) =>
          category.slug?.toLowerCase() === selected.toLowerCase() ||
          category.name?.toLowerCase() === selected.toLowerCase()
        )?.name ?? selected
      );
      filteredProducts = filteredProducts.filter((product) =>
        product.categories?.some((category) =>
          categoryFilters.some((selected) => selected.toLowerCase() === category.toLowerCase())
        )
      );
    }

    const brand = searchParams.get("brand")?.trim().toLowerCase();
    if (brand) {
      filteredProducts = filteredProducts.filter((product) => product.brand?.toLowerCase().includes(brand));
    }

    const color = searchParams.get("color")?.trim().toLowerCase();
    if (color) {
      filteredProducts = filteredProducts.filter((product) =>
        product.title?.toLowerCase().includes(color) ||
        product.tags?.some((tag) => tag.toLowerCase().includes(color))
      );
    }
    if (hasMinPrice || hasMaxPrice) {
      filteredProducts = filteredProducts.filter((product) =>
        productMatchesPriceRange(product, hasMinPrice ? minPriceParam : 0, hasMaxPrice ? maxPriceParam : Number.POSITIVE_INFINITY)
      );
    }
    const sort = searchParams.get("sort");
    if (sort === "price-low" || sort === "price-high") {
      const direction = sort === "price-low" ? 1 : -1;
      const edge = sort === "price-low" ? "min" : "max";
      filteredProducts = [...filteredProducts].sort((a, b) => {
        const left = getProductSortPrice(a, edge);
        const right = getProductSortPrice(b, edge);
        if (!Number.isFinite(left)) return Number.isFinite(right) ? 1 : 0;
        if (!Number.isFinite(right)) return -1;
        return direction * (left - right);
      });
    } else if (sort === "name-asc" || sort === "name-desc") {
      const direction = sort === "name-asc" ? 1 : -1;
      filteredProducts = [...filteredProducts].sort((a, b) => direction * a.title.localeCompare(b.title));
    } else if (sort === "rating") {
      filteredProducts = [...filteredProducts].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    let facets: Record<string, unknown> | undefined;
    if (offsetParam === 0) {
      const priceBounds = visibleProducts
        .map((product) => getProductPriceBounds(product))
        .filter((bounds): bounds is NonNullable<typeof bounds> => Boolean(bounds));
      const colorNames = ["red", "blue", "green", "yellow", "black", "white", "gray", "grey", "purple", "pink", "orange", "brown", "navy", "maroon", "silver", "gold", "beige", "tan", "cream", "ivory"];
      const colorValues = new Set<string>();
      for (const product of visibleProducts) {
        const title = product.title?.toLowerCase() || "";
        for (const name of colorNames) if (title.includes(name)) colorValues.add(name);
      }
      const colorMap: Record<string, string> = {
        red: "#dc2626", blue: "#3b82f6", green: "#22c55e", yellow: "#f59e0b", black: "#000000",
        white: "#ffffff", gray: "#a3a3a3", grey: "#a3a3a3", purple: "#9333ea", pink: "#ec4899",
        orange: "#f97316", brown: "#92400e", navy: "#1e40af", maroon: "#991b1b", silver: "#d1d5db",
        gold: "#f59e0b", beige: "#f5f5dc", tan: "#d2b48c", cream: "#fffdd0", ivory: "#fffff0",
      };
      facets = {
        brands: [...new Set(visibleProducts.map((product) => product.brand).filter((value): value is string => Boolean(value)))].sort(),
        colors: [...colorValues].sort().map((name) => ({ title: name[0].toUpperCase() + name.slice(1), base: colorMap[name] })),
        priceBounds: priceBounds.length
          ? { min: Math.min(...priceBounds.map((bounds) => bounds.min)), max: Math.max(...priceBounds.map((bounds) => bounds.max)) }
          : { min: 0, max: 0 },
        totalProducts: visibleProducts.length,
      };
    }
    const totalCount = filteredProducts.length;
    const products = limitParam === 0
      ? filteredProducts
      : filteredProducts.slice(offsetParam, offsetParam + limitParam);

    return NextResponse.json({
      products,
      total: totalCount,
      hasMore: limitParam === 0 ? false : totalCount > offsetParam + limitParam,
      ...(facets ? { facets } : {}),
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    const kind = getDatabaseFailureKind(error);

    return NextResponse.json(
      {
        error: kind === "other" ? "Internal Server Error" : databaseFailureMessage(kind),
        ...(process.env.NODE_ENV !== "production" && {
          details: error instanceof Error ? error.message : String(error),
        }),
      },
      { status: kind === "other" ? 500 : databaseFailureStatus(kind) }
    );
  }
}
