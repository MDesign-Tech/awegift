// src/app/api/admin/products/add/route.ts
import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { ProductType } from "../../../../../../type";
import { getServerSession } from "next-auth"; import { authOptions } from "@/lib/auth";
import { hasPermission, UserRole } from "@/lib/rbac/roles";
import { createNewProductLaunchNotification } from "@/lib/notification/helpers";
import { fetchUserFromFirestore } from "@/lib/firebase/adminUser";
import { invalidateCatalogCache } from "@/lib/firebase/catalogCache";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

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
    if (!userRole || !hasPermission(userRole, "canCreateProducts")) {
      return NextResponse.json(
        { error: "Forbidden - Insufficient permissions" },
        { status: 403 }
      );
    }

    const productData: Omit<ProductType, 'meta'> = await request.json();

    // Trim id if provided
    if (productData.id) {
      productData.id = productData.id.trim();
    }

    // Validate id if provided
    if (productData.id && (typeof productData.id !== 'string' || productData.id === '')) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    // Validate required fields
    if (!productData.title || !productData.categories || !Array.isArray(productData.categories) || productData.categories.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const pricingType = productData.pricingType || "fixed";
    if (!["fixed", "range", "request"].includes(pricingType)) {
      return NextResponse.json({ error: "Invalid pricing type" }, { status: 400 });
    }
    const productStatus = productData.productStatus || "draft";
    if (!["draft", "published", "scheduled", "unpublished", "archived"].includes(productStatus)) {
      return NextResponse.json({ error: "Invalid product status" }, { status: 400 });
    }
    if (productStatus === "scheduled" && (!productData.publishDate || !Number.isFinite(Date.parse(productData.publishDate)) || Date.parse(productData.publishDate) <= Date.now())) {
      return NextResponse.json({ error: "Scheduled products need a future publish date" }, { status: 400 });
    }
    if (productData.visibility && !["public", "private", "hidden"].includes(productData.visibility)) {
      return NextResponse.json({ error: "Invalid product visibility" }, { status: 400 });
    }
    if (pricingType === "fixed") {
      if (!Number.isFinite(Number(productData.price)) || Number(productData.price) < 0) {
        return NextResponse.json({ error: "Invalid fixed price" }, { status: 400 });
      }
      if (Number(productData.discount || 0) < 0 || Number(productData.discount || 0) > Number(productData.price)) {
        return NextResponse.json({ error: "Discount must be between 0 and the regular price" }, { status: 400 });
      }
      const variationPrices = (productData.variations || []).map((variation) => Number(variation.price)).filter((price) => Number.isFinite(price) && price >= 0);
      if (variationPrices.length && Number(productData.discount || 0) > Math.min(...variationPrices)) {
        return NextResponse.json({ error: "Discount cannot exceed the lowest variation price" }, { status: 400 });
      }
    }
    if (pricingType === "range") {
      const range = productData.priceRange;
      if (!range || !Number.isFinite(Number(range.min)) || !Number.isFinite(Number(range.max)) || range.min < 0 || range.max < 0 || range.min > range.max) {
        return NextResponse.json({ error: "Invalid price range" }, { status: 400 });
      }
      const discount = Number(productData.discount || 0);
      if (!Number.isFinite(discount) || discount < 0) {
        return NextResponse.json({ error: "Discount must be a non-negative amount" }, { status: 400 });
      }
      if (discount > Number(range.min)) {
        return NextResponse.json({ error: "Discount cannot exceed the minimum price" }, { status: 400 });
      }
      const variationPrices = (productData.variations || []).map((variation) => Number(variation.price)).filter((price) => Number.isFinite(price) && price >= 0);
      if (variationPrices.length && Number(productData.discount || 0) > Math.min(...variationPrices)) {
        return NextResponse.json({ error: "Discount cannot exceed the lowest variation price" }, { status: 400 });
      }
    }
    const slug = typeof productData.slug === "string"
      ? productData.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
      : productData.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    if (!slug) return NextResponse.json({ error: "Invalid product slug" }, { status: 400 });

    const existingBySlug = await adminDb.collection("products").where("slug", "==", slug).limit(1).get();
    if (!existingBySlug.empty) {
      return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
    }
    if (typeof productData.sku === "string" && productData.sku.trim()) {
      const existingBySku = await adminDb.collection("products").where("sku", "==", productData.sku.trim()).limit(1).get();
      if (!existingBySku.empty) {
        return NextResponse.json({ error: "A product with this SKU already exists" }, { status: 409 });
      }
    }
    if (
      (productData.isUnlimitedStock !== undefined &&
        typeof productData.isUnlimitedStock !== "boolean") ||
      (productData.isUnlimitedMinimumOrderQuantity !== undefined &&
        typeof productData.isUnlimitedMinimumOrderQuantity !== "boolean")
    ) {
      return NextResponse.json({ error: "Invalid product limits" }, { status: 400 });
    }

    // Add timestamps
    const now = new Date().toISOString();
    const productWithMeta: ProductType = {
      ...productData,
      slug,
      sku: typeof productData.sku === "string" ? productData.sku.trim() : "",
      shortDescription: productData.shortDescription?.trim() || "",
      pricingType,
      price: pricingType === "fixed" ? Number(productData.price) : undefined,
      discount: Number(productData.discount || 0),
      priceRange: pricingType === "range" ? productData.priceRange : undefined,
      productStatus,
      visibility: productData.visibility || "public",
      enableStockManagement: productData.enableStockManagement !== false,
      lowStockThreshold: Number.isSafeInteger(productData.lowStockThreshold) ? productData.lowStockThreshold : 5,
      allowBackorders: productData.allowBackorders === true,
      hasNoDimensionsOrWeight: productData.hasNoDimensionsOrWeight === true,
      requiresShipping: productData.requiresShipping !== false,
      isNewArrival: productData.isNewArrival === true,
      isBestSeller: productData.isBestSeller === true,
      displayPriority: Number.isSafeInteger(productData.displayPriority) ? productData.displayPriority : 0,
      colors: productData.colors || [], // start with admin provided colors
      isActive: productData.isActive !== undefined ? productData.isActive : true, // default active
      isFeatured: productData.isFeatured !== undefined ? productData.isFeatured : false, // default not featured
      isUnlimitedStock: productData.isUnlimitedStock === true,
      isUnlimitedMinimumOrderQuantity:
        productData.isUnlimitedMinimumOrderQuantity === true,
      meta: {
        createdAt: now,
        updatedAt: now,
        barcode: "",
        qrCode: "",
      },
      id: "", // Use provided id or empty for generation
    };

    // Extract colors using Imagga API if images exist
    if (productWithMeta.images.length > 0) {
      const colorsSet = new Set<string>();

      for (const imageUrl of productWithMeta.images) {
        try {
          const response = await fetch(`https://api.imagga.com/v2/colors?image_url=${encodeURIComponent(imageUrl)}`, {
            headers: {
              Authorization: `Basic ${Buffer.from(`${process.env.IMAGGA_API_KEY}:${process.env.IMAGGA_API_SECRET}`).toString("base64")}`,
            },
          });

          const data = await response.json();

          if (data.result && data.result.colors && data.result.colors.image_colors) {
            // Take top color by percent
            const topColor = data.result.colors.image_colors[0];
            if (topColor && topColor.closest_palette_color) {
              colorsSet.add(topColor.closest_palette_color.toLowerCase());
            }
          }
        } catch (err) {
          // Imagga color extraction failed
        }
      }

      productWithMeta.colors = Array.from(colorsSet);
      // Merge top colors into tags
      productWithMeta.tags = [...new Set([...(productWithMeta.tags || []), ...productWithMeta.colors])];
    }

    // Save to Firestore (exclude id from stored data)
    const { id, ...dataToStore } = productWithMeta;
    if (pricingType !== "fixed") delete (dataToStore as Partial<ProductType>).price;
    if (pricingType !== "range") delete (dataToStore as Partial<ProductType>).priceRange;
    let docRef;
    if (id) {
      // Use provided id
      await adminDb.collection("products").doc(id).set(dataToStore);
      docRef = { id };
    } else {
      // Generate id
      docRef = await adminDb.collection("products").add(dataToStore);
      productWithMeta.id = docRef.id;
    }

    invalidateCatalogCache("products");

    // Return saved product with ID
    return NextResponse.json(productWithMeta);

  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
