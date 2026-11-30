import assert from "node:assert/strict";
import test from "node:test";
import { isProductSuggestions, ProductSuggestions } from "../src/lib/ai/productSuggestions";

const validSuggestions: ProductSuggestions = {
  title: "Gift box",
  shortDescription: "A gift box",
  description: "A carefully arranged gift box.",
  brand: "",
  category: "Gifts",
  tags: ["gift"],
  colors: ["blue"],
  materials: [],
  productType: "physical",
  characteristics: ["Ribbon"],
  seoTitle: "Gift box | AweGift",
  metaDescription: "A gift box for special occasions.",
  seoKeywords: ["gift box"],
  imageAltText: "Blue gift box with ribbon",
};

test("accepts a complete product suggestions response", () => {
  assert.equal(isProductSuggestions(validSuggestions), true);
});

test("rejects incomplete or oversized product suggestions", () => {
  const { seoKeywords: _seoKeywords, ...incomplete } = validSuggestions;
  assert.equal(isProductSuggestions(incomplete), false);
  assert.equal(isProductSuggestions({ ...validSuggestions, title: "x".repeat(201) }), false);
  assert.equal(isProductSuggestions({ ...validSuggestions, tags: Array(21).fill("tag") }), false);
});
