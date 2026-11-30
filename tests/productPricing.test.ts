import assert from "node:assert/strict";
import test from "node:test";
import {
  getEffectiveProductStatus,
  getProductPriceBounds,
  getProductSortPrice,
  getProductUnitPrice,
  isProductPubliclyVisible,
  productMatchesPriceRange,
} from "../src/lib/productPricing";

test("fixed prices subtract an amount discount for storefront and checkout", () => {
  const product = { pricingType: "fixed" as const, price: 100, discount: 15 };
  assert.deepEqual(getProductPriceBounds(product), { min: 85, max: 85 });
  assert.equal(getProductUnitPrice(product), 85);
});

test("ranged prices use their bounds and never use a legacy price placeholder", () => {
  const product = { pricingType: "range" as const, price: 1, priceRange: { min: 7000, max: 90000 }, discount: 500 };
  assert.deepEqual(getProductPriceBounds(product), { min: 6500, max: 89500 });
  assert.equal(getProductUnitPrice(product), null);
  assert.equal(getProductSortPrice(product), 6500);
  assert.equal(productMatchesPriceRange(product, 80000, 100000), true);
  assert.equal(productMatchesPriceRange(product, 100000, 110000), false);
});

test("request pricing has no numeric amount", () => {
  assert.equal(getProductPriceBounds({ pricingType: "request", price: 5 }), null);
});

test("variation prices set the displayed range and the selected variation checkout price", () => {
  const product = {
    pricingType: "fixed" as const,
    price: 1000,
    discount: 100,
    variations: [
      { id: "small", name: "Small", price: 800 },
      { id: "large", name: "Large", price: 1400 },
    ],
  };
  assert.deepEqual(getProductPriceBounds(product), { min: 700, max: 1300 });
  assert.equal(getProductUnitPrice({ ...product, selectedVariationId: "large" }), 1300);
});

test("visibility distinguishes drafts, scheduled products and public products", () => {
  const now = Date.parse("2026-01-01T00:00:00Z");
  const base = { isActive: true, visibility: "public" as const };
  assert.equal(isProductPubliclyVisible({ ...base, productStatus: "draft" }, now), false);
  assert.equal(getEffectiveProductStatus({ ...base, productStatus: "scheduled", publishDate: "2026-01-02T00:00:00Z" }, now), "scheduled");
  assert.equal(isProductPubliclyVisible({ ...base, productStatus: "scheduled", publishDate: "2026-01-02T00:00:00Z" }, now), false);
  assert.equal(isProductPubliclyVisible({ ...base, productStatus: "scheduled", publishDate: "2025-12-31T00:00:00Z" }, now), true);
  assert.equal(isProductPubliclyVisible({ ...base, productStatus: "published" }, now), true);
});
