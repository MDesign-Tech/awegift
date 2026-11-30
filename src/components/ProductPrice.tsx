"use client";

import PriceFormat from "./PriceFormat";
import type { ProductType } from "../../type";
import { getProductPriceBounds } from "@/lib/productPricing";
import { useTranslations } from "next-intl";

interface ProductPriceProps {
  product: Partial<ProductType>;
  regularPrice?: number;
  className?: string;
}

function PriceRange({ min, max }: { min: number; max: number }) {
  return <><PriceFormat amount={min} />{min !== max && <> <span aria-hidden="true">–</span> <PriceFormat amount={max} /></>}</>;
}

export default function ProductPrice({ product, regularPrice, className = "" }: ProductPriceProps) {
  const storefront = useTranslations("Storefront");
  if (product.pricingType === "request") {
    return <div className={`font-semibold text-gray-800 ${className}`}>{storefront("priceOnRequest")}</div>;
  }

  const pricingProduct = product.price === undefined && regularPrice !== undefined
    ? { ...product, price: regularPrice }
    : product;
  const regular = getProductPriceBounds(pricingProduct, { includeDiscount: false });
  const selling = getProductPriceBounds(pricingProduct);
  if (!regular || !selling) return <div className={`font-semibold text-gray-800 ${className}`}>{storefront("priceOnRequest")}</div>;

  const discounted = (product.discount || 0) > 0;
  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      {discounted && <del className="text-sm text-gray-500"><PriceRange {...regular} /></del>}
      <span className="font-semibold text-sky-color"><PriceRange {...selling} /></span>
    </div>
  );
}
