"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { CategoryType } from "../../../../type";
import { getLocalizedCategoryName } from "@/lib/category-localization";
import { getProductLocale } from "@/lib/product-localization";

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
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center md:mb-12">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl dark:text-gray-100">
            {home("categories")}
          </h2>
          <p className="mx-auto max-w-2xl text-gray-600 dark:text-gray-300">
            {storefront("categoryIntroduction")}
          </p>
          <Link
            href="/categories"
            className="group mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-theme-color px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-theme-color/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-color focus-visible:ring-offset-2"
          >
            View All Categories
            <svg
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.75}
                d="M5 12h14m-6-6 6 6-6 6"
              />
            </svg>
          </Link>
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
      </div>
    </section>
  );
}
