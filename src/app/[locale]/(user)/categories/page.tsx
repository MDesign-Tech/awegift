export const dynamic = "force-dynamic";
import Container from "@/components/Container";
import InfiniteCategoryGrid from "@/components/pages/categories/InfiniteCategoryGrid";
import { getData } from "../helpers";
import { generateSEO } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { CategoryType } from "../../../../../type";
import JsonLd from "@/components/JsonLd";
import { SITE_URL } from "@/lib/seo";
import { getLocale, getTranslations } from "next-intl/server";

type CategoryWithCount = CategoryType & { productCount: number };
type EnrichedCategory = CategoryWithCount & { count: number };

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const nav = await getTranslations({ locale, namespace: "Navigation" });
  const products = await getTranslations({ locale, namespace: "Products" });
  return generateSEO({
    title: `${nav("categories")} | AweGift`,
    description: products("seoDescription"),
    keywords: [
      "gift categories",
      "personalized gifts",
      "custom presents",
      "wedding gifts",
      "shop by category",
    ],
    url: "/categories",
  });
}

export default async function CategoriesPage() {
  const locale = await getLocale();
  const nav = await getTranslations({ locale, namespace: "Navigation" });
  const storefront = await getTranslations({ locale, namespace: "Storefront" });
  // Fetch categories with product counts from API
  const categoriesData = await getData(`/api/categories`) as CategoryWithCount[];

  // Map to Category interface expected by InfiniteCategoryGrid
  const enrichedCategories =
    categoriesData?.map((category) => ({
      slug: category.slug,
      name: category.name,
      url: category.image || "",
      description: category.description || "",
      count: category.productCount || 0,
      localizedContent: category.localizedContent,
    })) || [];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "Product Categories | AweGift",
        url: `${SITE_URL}/categories`,
        description:
          "Browse AweGift product categories, including personalized products, printing, branding, packaging and corporate supplies in Rwanda.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Categories",
            item: `${SITE_URL}/categories`,
          },
        ],
      },
    ],
  };

  return (
    <Container className="py-4 md:py-8">
      <JsonLd data={structuredData} />
      {/* Page Header */}
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 dark:text-gray-100">
            {nav("categories")}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl dark:text-gray-300">
            {storefront("categoryIntroduction")}
          </p>
        </div>

        {/* Breadcrumb */}
        <nav className="text-xs sm:text-sm">
          <ol className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
            <li>
              <Link href="/" className="transition-colors hover:text-gray-700 dark:hover:text-gray-200">
                {nav("home")}
              </Link>
            </li>
            <li>/</li>
            <li className="font-medium text-gray-900 dark:text-gray-100">{nav("categories")}</li>
          </ol>
        </nav>
      </div>

      {/* Categories Grid */}
      <InfiniteCategoryGrid
        initialCategories={enrichedCategories}
        totalProducts={enrichedCategories.reduce((sum: number, cat) => sum + cat.count, 0)}
        allProducts={[]}
      />
    </Container>
  );
}
