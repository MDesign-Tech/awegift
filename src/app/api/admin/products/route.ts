// app/api/products/route.ts
export const runtime = "nodejs"; // ✅ Force Node runtime

import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ProductType } from "../../../../../type";
import { hasPermission, UserRole } from "@/lib/rbac/roles";
import { fetchUserFromFirestore } from "@/lib/firebase/adminUser";
import { getCatalogProducts } from "@/lib/firebase/catalogCache";

export async function GET() {
  try {
    // Get session using getServerSession (production-safe)
    const session = await getServerSession(authOptions);
    const headersInstance = await headers();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized - No session found" },
        { status: 401 }
      );
    }

    // Fetch user role
        const user = await fetchUserFromFirestore(session.user.id);
        if (!user) {
            return NextResponse.json(
              { error: "User deleted", code: "USER_DELETED" },
              { status: 401 }
            );
        }

    const userRole = session.user.role as UserRole;
    if (!userRole || !hasPermission(userRole, "canViewProducts")) {
      return NextResponse.json(
        { error: "Forbidden - Insufficient permissions" },
        { status: 403 }
      );
    }

    // Parse query params from referer or fallback to localhost
    const url = new URL(headersInstance.get("referer") || "http://localhost");
    const limitParam = parseInt(url.searchParams.get("limit") || "20");
    const offsetParam = parseInt(url.searchParams.get("offset") || "0");
    const searchQuery = url.searchParams.get("q")?.trim();
    const categoryFilters = url.searchParams
      .getAll("category")
      .map(c => c.trim())
      .filter(Boolean);

    // Fetch all products from Firestore (up to 5000)
    let products = await getCatalogProducts<ProductType>();

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      products = products.filter(product => {
        return [product.title, product.brand, product.description].some(
          value => typeof value === "string" && value.toLowerCase().includes(query)
        );
      });
    }

    // Apply category filter
    if (categoryFilters.length > 0) {
      products = products.filter(product => {
        return product.categories?.some(cat => categoryFilters.includes(cat));
      });
    }

    const totalCount = products.length;

    // Apply pagination
    const paginatedProducts = products.slice(offsetParam, offsetParam + limitParam);

    return NextResponse.json({
      products: paginatedProducts,
      total: totalCount,
      hasMore: totalCount > offsetParam + limitParam,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
