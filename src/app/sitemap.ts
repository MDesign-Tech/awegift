import type { MetadataRoute } from "next";
import { getCatalogCategories, getCatalogProducts } from "@/lib/firebase/catalogCache";
import { getCustomerFacingCategories } from "@/lib/customerCategoryVisibility";
import { isProductPubliclyVisible } from "@/lib/productPricing";
import { getCanonicalUrl, SITE_URL } from "@/lib/seo";
import { routing } from "@/i18n/routing";
import type { ProductType, CategoryType } from "../../type";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const publicPages = [
  "",
  "/products",
  "/categories",
  "/about",
  "/contact",
  "/services",
  "/inquiry",
  "/faqs",
  "/privacy-policy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [allProducts, categories] = await Promise.all([
    getCatalogProducts<ProductType>(),
    getCatalogCategories<CategoryType>(),
  ]);
  const publicProducts = allProducts.filter((product) => isProductPubliclyVisible(product));
  const products = publicProducts.filter((product) => product.seoIndexable !== false);
  const categoryRecords = getCustomerFacingCategories(categories, publicProducts)
    .filter((category) => category.seoIndexable !== false);

  const pageEntries: MetadataRoute.Sitemap = routing.locales.flatMap((locale) =>
    publicPages.map((path) => ({
      url: `${SITE_URL}/${locale}${path ? `/${path}` : ""}`,
      alternates: { languages: Object.fromEntries(routing.locales.map((language) => [language, `${SITE_URL}/${language}${path ? `/${path}` : ""}`])) },
    }))
  );
  const productEntries: MetadataRoute.Sitemap = routing.locales.flatMap((locale) => products.map((product) => {
    const englishUrl = getCanonicalUrl(`/en/products/${encodeURIComponent(product.id)}`, product.canonicalUrl);
    const languages = Object.fromEntries(routing.locales
      .filter((language) => language === "en" || Boolean(
        (product.localizedContent?.[language]?.title || product.localizedContent?.[language]?.name) &&
        product.localizedContent?.[language]?.description
      ))
      .map((language) => [language, language === "en" ? englishUrl : `${SITE_URL}/${language}/products/${encodeURIComponent(product.id)}`]));
    return {
      url: locale === "en" ? englishUrl : `${SITE_URL}/${locale}/products/${encodeURIComponent(product.id)}`,
      alternates: { languages },
      ...(typeof product.meta?.updatedAt === "string" && !Number.isNaN(Date.parse(product.meta.updatedAt))
        ? { lastModified: new Date(product.meta.updatedAt) } : {}),
    };
  }));
  const categoryEntries: MetadataRoute.Sitemap = routing.locales.flatMap((locale) => categoryRecords.map((category) => {
    const query = new URLSearchParams({ category: category.slug });
    const path = `/products?${query}`;
    const englishUrl = getCanonicalUrl(`/en${path}`, category.canonicalUrl);
    const languages = Object.fromEntries(routing.locales
      .filter((language) => language === "en" || Boolean(
        category.localizedContent?.[language]?.name &&
        category.localizedContent?.[language]?.description
      ))
      .map((language) => [language, language === "en" ? englishUrl : `${SITE_URL}/${language}${path}`]));
    return {
      url: locale === "en" ? englishUrl : `${SITE_URL}/${locale}${path}`,
      alternates: { languages },
    };
  }));

  return [...pageEntries, ...categoryEntries, ...productEntries];
}
