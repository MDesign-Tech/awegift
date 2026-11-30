"use client";

import { useState } from "react";
import type { ProductType } from "../../type";
import ProductPrice from "./ProductPrice";
import AddToCartButton from "./AddToCartButton";
import { useTranslations } from "next-intl";

export default function ProductPurchasePanel({ product }: { product: ProductType }) {
  const storefront = useTranslations("Storefront");
  const variations = product.variations ?? [];
  const [variationId, setVariationId] = useState(variations[0]?.id ?? "");
  const variation = variations.find((item) => item.id === variationId);
  const selectedProduct: ProductType = {
    ...product,
    ...(variation ? {
      selectedVariationId: variation.id,
      selectedVariationName: variation.name,
      ...(variation.price !== undefined ? { price: variation.price, pricingType: "fixed" as const } : {}),
      ...(variation.stock !== undefined ? { stock: variation.stock } : {}),
      ...(variation.isUnlimitedStock !== undefined ? { isUnlimitedStock: variation.isUnlimitedStock } : {}),
    } : {}),
  };

  return (
    <div className="space-y-4">
      {variations.length > 0 && (
        <div>
          <label htmlFor="product-variation" className="mb-1 block text-sm font-medium text-gray-700">{storefront("chooseProductOption")}</label>
          <select id="product-variation" value={variationId} onChange={(event) => setVariationId(event.target.value)} className="w-full max-w-sm rounded-md border border-gray-300 px-3 py-2">
            {variations.map((item) => <option key={item.id} value={item.id}>{item.name}{item.price !== undefined ? ` — ${item.price.toLocaleString()} RWF` : ""}</option>)}
          </select>
        </div>
      )}
      <ProductPrice product={selectedProduct} />
      <AddToCartButton product={selectedProduct} variant="primary" size="lg" />
    </div>
  );
}
