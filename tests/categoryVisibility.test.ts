import assert from "node:assert/strict";
import test from "node:test";
import type { CategoryType } from "../type";
import {
  getCustomerFacingCategories,
  type ProductCategoryRelations,
} from "../src/lib/customerCategoryVisibility";

const category = (name: string): CategoryType => ({
  id: name,
  name,
  slug: name.toLowerCase().replaceAll(" ", "-"),
  description: "",
  image: "",
});

const product = (
  categories: string[],
  overrides: Partial<ProductCategoryRelations> = {},
): ProductCategoryRelations => ({
  categories,
  isActive: true,
  visibility: "public",
  productStatus: "published",
  ...overrides,
});

test("customer categories include zero, one, and multiple published product counts correctly", () => {
  const categories = [category("Zero"), category("One"), category("Many")];
  const products = [
    product(["One"]),
    product(["Many", "Many"]),
    product([" many "]),
  ];

  assert.deepEqual(
    getCustomerFacingCategories(categories, products).map(({ name, productCount }) => ({
      name,
      productCount,
    })),
    [
      { name: "One", productCount: 1 },
      { name: "Many", productCount: 2 },
    ],
  );
});

test("draft-only, archived, unpublished, hidden, inactive, and future products do not expose a category", () => {
  const categories = [
    category("Draft only"),
    category("Archived only"),
    category("Unpublished only"),
    category("Hidden only"),
    category("Inactive only"),
    category("Scheduled only"),
  ];
  const products = [
    product(["Draft only"], { productStatus: "draft" }),
    product(["Archived only"], { productStatus: "archived" }),
    product(["Unpublished only"], { productStatus: "unpublished" }),
    product(["Hidden only"], { visibility: "hidden" }),
    product(["Inactive only"], { isActive: false }),
    product(["Scheduled only"], {
      productStatus: "scheduled",
      publishDate: "2099-01-01T00:00:00.000Z",
    }),
  ];

  assert.deepEqual(getCustomerFacingCategories(categories, products), []);
});

test("a published product exposes a category even when draft products are also assigned", () => {
  const categories = [category("Mixed")];
  const products = [
    product(["Mixed"], { productStatus: "draft" }),
    product(["Mixed"]),
    product(["Mixed"], { visibility: "private" }),
  ];

  assert.equal(getCustomerFacingCategories(categories, products)[0]?.productCount, 1);
});

test("featured and limit options only affect customer-facing selection", () => {
  const categories = [
    { ...category("Not featured"), isFeatured: false },
    { ...category("Featured one"), isFeatured: true },
    { ...category("Featured two"), isFeatured: true },
  ];
  const products = categories.map(({ name }) => product([name]));

  assert.deepEqual(
    getCustomerFacingCategories(categories, products, { featuredOnly: true, limit: 1 })
      .map(({ name }) => name),
    ["Featured one"],
  );
});
