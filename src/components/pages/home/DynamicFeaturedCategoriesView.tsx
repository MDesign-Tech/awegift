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
        </div>
        {categories.length ? (
          <div className="flex flex-wrap justify-center gap-4">
            {categories.map((category) => {
              const name = getLocalizedCategoryName(category, locale);
              return (
                <Link
                  key={category.id || category.slug}
                  href={`/products?category=${encodeURIComponent(category.slug)}`}
                  className="group w-[calc(50%-0.5rem)] max-w-[15rem] overflow-hidden rounded-xl border border-gray-100 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-theme-color sm:w-48 md:w-52 dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-800">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={name}
                        fill
                        sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 20vw"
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
                    <p                     className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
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
