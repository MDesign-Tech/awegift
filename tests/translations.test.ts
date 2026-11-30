import assert from "node:assert/strict";
import test from "node:test";
import en from "../messages/en.json";
import fr from "../messages/fr.json";
import rw from "../messages/rw.json";
import {
  getMessages,
  mergeMessages,
  type MessageTree,
} from "../src/i18n/messages";
import { getLocalizedCategoryName } from "../src/lib/category-localization";
import {
  getLocalizedProductText,
  getProductLocale,
} from "../src/lib/product-localization";

function flattenKeys(
  value: Record<string, unknown>,
  prefix = "",
): string[] {
  return Object.entries(value).flatMap(([key, child]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    return typeof child === "object" && child !== null
      ? flattenKeys(child as Record<string, unknown>, fullKey)
      : [fullKey];
  });
}

test("EN, FR, and RW dictionaries have matching keys and interpolation variables", () => {
  const englishKeys = flattenKeys(en).sort();

  for (const dictionary of [fr, rw]) {
    assert.deepEqual(flattenKeys(dictionary).sort(), englishKeys);
    for (const key of englishKeys) {
      const read = (source: Record<string, unknown>) =>
        key.split(".").reduce<unknown>((current, segment) => {
          if (typeof current !== "object" || current === null) return undefined;
          return (current as Record<string, unknown>)[segment];
        }, source);
      const placeholders = (value: unknown) =>
        typeof value === "string"
          ? [...value.matchAll(/\{([A-Za-z0-9_]+)\}/g)]
              .map((match) => match[1])
              .sort()
          : [];
      assert.deepEqual(placeholders(read(dictionary)), placeholders(read(en)), key);
    }
  }
});

test("localized category names use stable aliases and localized record fields", () => {
  assert.equal(
    getLocalizedCategoryName(
      { slug: "corporate-gifts", name: "Corporate Gifts" },
      "fr",
    ),
    "Cadeaux d'entreprise",
  );
  assert.equal(
    getLocalizedCategoryName(
      { slug: "corporate-gifts", name: "Corporate Gifts" },
      "rw",
    ),
    "Impano z'ibigo",
  );
  assert.equal(
    getLocalizedCategoryName(
      {
        slug: "made-to-order",
        name: "Made to order",
        localizedContent: { fr: { name: "Sur mesure" } },
      },
      "fr",
    ),
    "Sur mesure",
  );
  assert.equal(
    getLocalizedCategoryName({ name: "New category" }, "rw"),
    "New category",
  );
});

test("localized product text supports nested locale fields and English fallback", () => {
  const product = {
    title: { en: "Gift box", fr: "Boîte cadeau" },
    description: { en: "A custom gift box" },
  };
  assert.equal(getLocalizedProductText(product, "fr", "title"), "Boîte cadeau");
  assert.equal(getLocalizedProductText(product, "rw", "title"), "Gift box");
  assert.equal(
    getLocalizedProductText(product, "rw", "description"),
    "A custom gift box",
  );
});

test("missing localized messages fall back to English without exposing keys", () => {
  const fallback = mergeMessages(
    en as MessageTree,
    { Common: { search: "Chercher" } } as MessageTree,
  );
  assert.equal((fallback.Common as MessageTree).search, "Chercher");
  assert.equal((fallback.Common as MessageTree).addToCart, en.Common.addToCart);
  assert.equal(
    (getMessages("fr").Navigation as MessageTree).home,
    "Accueil",
  );
  assert.equal(getProductLocale("unsupported"), "en");
});
