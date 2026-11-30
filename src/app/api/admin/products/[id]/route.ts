import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { ProductType } from "../../../../../../type";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { hasPermission, UserRole } from "@/lib/rbac/roles";
import { fetchUserFromFirestore } from "@/lib/firebase/adminUser";
import { invalidateCatalogCache } from "@/lib/firebase/catalogCache";
import { FieldValue } from "firebase-admin/firestore";

// GET product
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    if (!userRole || !hasPermission(userRole, "canViewProducts")) {
      return NextResponse.json(
        { error: "Forbidden - Insufficient permissions" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const docRef = adminDb.collection("products").doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const data = docSnap.data() as any;
    const { id: _, ...productData } = data;
    const product = { id: docSnap.id, ...productData } as ProductType;
    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PUT (update) product
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    if (!userRole || !hasPermission(userRole, "canUpdateProducts")) {
      return NextResponse.json(
        { error: "Forbidden - Insufficient permissions" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const productData: Partial<ProductType> = await request.json();

    if (productData.pricingType !== undefined && !["fixed", "range", "request"].includes(productData.pricingType)) {
      return NextResponse.json({ error: "Invalid pricing type" }, { status: 400 });
    }
    if (productData.slug !== undefined) {
      const normalizedSlug = productData.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      if (!normalizedSlug) return NextResponse.json({ error: "Invalid product slug" }, { status: 400 });
      const slugMatches = await adminDb.collection("products").where("slug", "==", normalizedSlug).limit(2).get();
      if (slugMatches.docs.some(doc => doc.id !== id)) return NextResponse.json({ error: "A product with this slug already exists" }, { status: 409 });
      productData.slug = normalizedSlug;
    }
    if (typeof productData.sku === "string" && productData.sku.trim()) {
      const skuMatches = await adminDb.collection("products").where("sku", "==", productData.sku.trim()).limit(2).get();
      if (skuMatches.docs.some(doc => doc.id !== id)) return NextResponse.json({ error: "A product with this SKU already exists" }, { status: 409 });
      productData.sku = productData.sku.trim();
    }

    // Validate provided fields
    if ((productData.title !== undefined && productData.title === "") ||
        (productData.price !== undefined && productData.price === null) ||
        (productData.isUnlimitedStock !== undefined &&
          typeof productData.isUnlimitedStock !== "boolean") ||
        (productData.isUnlimitedMinimumOrderQuantity !== undefined &&
          typeof productData.isUnlimitedMinimumOrderQuantity !== "boolean") ||
        (productData.categories !== undefined && (!Array.isArray(productData.categories) || productData.categories.length === 0))) {
      return NextResponse.json({ error: "Invalid field values" }, { status: 400 });
    }

    const docRef = adminDb.collection("products").doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Get existing product data
    const existingData = docSnap.data() as ProductType;
    const pricingType = productData.pricingType || existingData.pricingType || "fixed";
    const productStatus = productData.productStatus ?? existingData.productStatus ?? (existingData.isActive === false ? "unpublished" : "published");
    const visibility = productData.visibility ?? existingData.visibility ?? "public";
    const publishDate = productData.publishDate ?? existingData.publishDate;
    if (!["draft", "published", "scheduled", "unpublished", "archived"].includes(productStatus)) {
      return NextResponse.json({ error: "Invalid product status" }, { status: 400 });
    }
    if (!["public", "private", "hidden"].includes(visibility)) {
      return NextResponse.json({ error: "Invalid product visibility" }, { status: 400 });
    }
    if (productStatus === "scheduled" && (!publishDate || !Number.isFinite(Date.parse(publishDate)) || Date.parse(publishDate) <= Date.now())) {
      return NextResponse.json({ error: "Scheduled products need a future publish date" }, { status: 400 });
    }
    const effectivePrice = productData.price ?? existingData.price;
    const effectiveRange = productData.priceRange ?? existingData.priceRange;
    const effectiveDiscount = Number(productData.discount ?? existingData.discount ?? 0);
    const effectiveVariations = productData.variations ?? existingData.variations ?? [];
    const variationPrices = effectiveVariations.map((variation) => Number(variation.price)).filter((price) => Number.isFinite(price) && price >= 0);
    if (pricingType === "fixed") {
      if (!Number.isFinite(Number(effectivePrice)) || Number(effectivePrice) < 0) {
        return NextResponse.json({ error: "Invalid fixed price" }, { status: 400 });
      }
      if (!Number.isFinite(effectiveDiscount) || effectiveDiscount < 0 || effectiveDiscount > Number(effectivePrice)) {
        return NextResponse.json({ error: "Discount cannot exceed the regular price" }, { status: 400 });
      }
      if (variationPrices.length && effectiveDiscount > Math.min(...variationPrices)) {
        return NextResponse.json({ error: "Discount cannot exceed the lowest variation price" }, { status: 400 });
      }
    }
    if (pricingType === "range") {
      if (!effectiveRange || !Number.isFinite(Number(effectiveRange.min)) || !Number.isFinite(Number(effectiveRange.max)) || effectiveRange.min < 0 || effectiveRange.max < 0 || effectiveRange.min > effectiveRange.max) {
        return NextResponse.json({ error: "Invalid price range" }, { status: 400 });
      }
      if (!Number.isFinite(effectiveDiscount) || effectiveDiscount < 0 || effectiveDiscount > effectiveRange.min) {
        return NextResponse.json({ error: "Discount cannot exceed the minimum price" }, { status: 400 });
      }
      if (variationPrices.length && effectiveDiscount > Math.min(...variationPrices)) {
        return NextResponse.json({ error: "Discount cannot exceed the lowest variation price" }, { status: 400 });
      }
    }

    // Prepare update object for partial updates
    const updatedData: any = { ...productData };
    updatedData.productStatus = productStatus;
    updatedData.visibility = visibility;
    updatedData.pricingType = pricingType;
    updatedData.discount = effectiveDiscount;
    if (pricingType === "fixed") {
      updatedData.price = Number(effectivePrice);
      updatedData.priceRange = FieldValue.delete();
    } else if (pricingType === "range") {
      updatedData.price = FieldValue.delete();
      updatedData.priceRange = effectiveRange;
    } else {
      updatedData.price = FieldValue.delete();
      updatedData.priceRange = FieldValue.delete();
    }

    // Update meta
    const now = new Date().toISOString();
    updatedData.meta = {
      ...existingData.meta,
      updatedAt: now,
      createdAt: existingData.meta?.createdAt || now, // Preserve createdAt or set if missing
      barcode: existingData.meta?.barcode || "",
      qrCode: existingData.meta?.qrCode || "",
    };

    await docRef.update(updatedData);
    invalidateCatalogCache("products");

    const responseData: any = { ...existingData, ...productData, id, pricingType, discount: effectiveDiscount };
    if (pricingType === "fixed") { responseData.price = Number(effectivePrice); delete responseData.priceRange; }
    else if (pricingType === "range") { delete responseData.price; responseData.priceRange = effectiveRange; }
    else { delete responseData.price; delete responseData.priceRange; }
    return NextResponse.json(responseData);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE product
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    if (!userRole || !hasPermission(userRole, "canDeleteProducts")) {
      return NextResponse.json(
        { error: "Forbidden - Insufficient permissions" },
        { status: 403 }
      );
    }

    const { id } = await params;

    const docRef = adminDb.collection("products").doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await docRef.delete();
    invalidateCatalogCache("products");
    return NextResponse.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
