"use client";

import Image from "next/image";
import Link from "next/link";
import Container from "@/components/Container";
import { useLocale, useTranslations } from "next-intl";
import type { CategoryType } from "../../../../type";
import { getLocalizedCategoryName } from "@/lib/category-localization";
import { getProductLocale } from "@/lib/product-localization";
import ViewAllButton from "./ViewAllButton";

type FeaturedCategory = CategoryType & { productCount: number };

export default function DynamicFeaturedCategoriesView({
  categories,
}: {
  categories: FeaturedCategory[];
}) {
  const locale = getProductLocale(useLocale());
  const home = useTranslations("Home");
  const storefront = useTranslations("Storefront");

  return (
    <section className="bg-gradient-to-b from-gray-50 to-white py-12 md:py-16 dark:from-gray-950 dark:to-gray-900">
      <Container>
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 text-center sm:text-left">
            <h2 className="mb-2 text-3xl font-bold text-gray-900 md:text-4xl dark:text-gray-100">
              {home("categories")}
            </h2>
            <p className="mx-auto max-w-2xl px-2 text-sm text-gray-600 sm:mx-0 sm:px-0 sm:text-left md:text-base dark:text-gray-300">
              {storefront("categoryIntroduction")}
            </p>
          </div>
          <div className="flex justify-center sm:justify-end">
            <ViewAllButton href="/categories">
              {storefront("viewAllCategories")}
            </ViewAllButton>
          </div>
        </div>
        {categories.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => {
              const name = getLocalizedCategoryName(category, locale);
              return (
                <Link
                  key={category.id || category.slug}
                  href={`/products?category=${encodeURIComponent(category.slug)}`}
                  className="group w-full overflow-hidden rounded-xl border border-gray-100 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-theme-color dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-gray-100 dark:bg-gray-800">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={name}
                        fill
                        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                        className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gray-100 text-sm text-gray-400 dark:bg-gray-800">
                        AweGift
                      </div>
                    )}
                  </div>
                  <div className="p-3 sm:p-4">
                    <h3 className="text-center font-semibold text-gray-900 group-hover:text-theme-color dark:text-gray-100">
                      {name}
                    </h3>
                    <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
                      {storefront("productCount", {
                        count: category.productCount,
                      })}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="py-10 text-center text-lg text-gray-500">
            {storefront("noCategoriesAtMoment")}
          </p>
        )}
        <div className="mt-6 flex justify-center sm:mt-8 sm:justify-end">
          <ViewAllButton href="/categories">
            {storefront("viewAllCategories")}
          </ViewAllButton>
        </div>
      </Container>
    </section>
  );
}
