"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { FiArrowRight, FiPackage } from "react-icons/fi";
import { useLocale, useTranslations } from "next-intl";
import { getLocalizedCategoryName } from "@/lib/category-localization";
import { getProductLocale } from "@/lib/product-localization";

interface Category {
  slug: string;
  name: string;
  url: string;
  description: string;
  count?: number;
  localizedContent?: unknown;
}

interface InfiniteCategoryGridProps {
  initialCategories?: Category[];
  totalProducts?: number;
  allProducts?: any[];
}

// Category skeleton component
const CategorySkeleton = () => (
  <div className="w-48 max-w-full bg-white rounded-2xl shadow-md overflow-hidden h-full animate-pulse border border-gray-100 dark:border-gray-700 dark:bg-gray-900">
    <div className="aspect-[3/4] bg-gray-200 dark:bg-gray-800"></div>
    <div className="p-4 lg:p-5">
      <div className="mb-2 h-4 rounded bg-gray-200 lg:h-5 dark:bg-gray-700"></div>
      <div className="mb-1 h-3 rounded bg-gray-200 dark:bg-gray-700"></div>
      <div className="mb-3 h-3 w-3/4 rounded bg-gray-200 dark:bg-gray-700"></div>
      <div className="flex items-center justify-between">
        <div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-700"></div>
        <div className="h-4 w-4 rounded bg-gray-200 dark:bg-gray-700"></div>
      </div>
    </div>
  </div>
);



const CategoryCard: React.FC<{ category: Category; index: number }> = ({
  category,
}) => {
  const locale = getProductLocale(useLocale());
  const storefront = useTranslations("Storefront");
  const categoryName = getLocalizedCategoryName(category, locale);
  const categorySlug = category.slug;
  const productCount = category.count || 0;
  const isDisabled = productCount === 0;

  const cardContent = (
    <div
      className={`relative w-full rounded-2xl border bg-white shadow-md overflow-hidden h-full transition-all duration-500 dark:bg-gray-900 ${
        isDisabled
          ? "border-gray-200 opacity-60 cursor-not-allowed dark:border-gray-700"
          : "group border-gray-100 hover:border-accent-color hover:shadow-2xl transform hover:-translate-y-3 hover:scale-[1.02] dark:border-gray-700"
      }`}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden">
        {category.url ? (
          <img
            src={category.url}
            alt={categoryName}
            className={`block h-full w-full object-cover object-center transition-transform duration-700 ${
              isDisabled
                ? "filter grayscale"
                : "group-hover:scale-110 filter group-hover:brightness-110"
            }`}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
            <svg
              className="h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}

        {/* Multi-layered Overlay - Only for enabled categories */}
        {!isDisabled && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute inset-0 bg-gradient-to-br from-theme-color/10 to-accent-color/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </>
        )}

        {/* Product Count Badge */}
        <div
          className={`absolute top-3 left-3 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg transition-transform duration-300 ${
            isDisabled
              ? "bg-gray-500"
              : "bg-gradient-to-r from-theme-color to-accent-color transform group-hover:scale-110"
          }`}
        >
          {storefront("itemsCount", { count: productCount })}
        </div>

        {/* Category Icon with Enhanced Animation - Only for enabled categories */}
        {!isDisabled && (
          <div className="absolute top-3 right-3 rounded-full bg-white/95 p-2 shadow-lg backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-x-4 translate-y-[-4px] group-hover:translate-x-0 group-hover:translate-y-0 group-hover:rotate-12 dark:bg-gray-900/95">
            <FiPackage className="w-4 h-4 text-theme-color" />
          </div>
        )}

        {/* Disabled Overlay */}
        {isDisabled && (
          <div className="absolute inset-0 bg-gray-900/30 flex items-center justify-center">
            <div className="rounded-full bg-white/90 px-4 py-2 backdrop-blur-sm dark:bg-gray-800/95">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-100">
                {storefront("outOfStock")}
              </span>
            </div>
          </div>
        )}

        {/* Shimmer Effect - Only for enabled categories */}
        {!isDisabled && (
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          </div>
        )}
      </div>

      {/* Content with Enhanced Typography */}
      <div className="p-4 lg:p-5 relative">
        <div className="flex items-center justify-between">
          <h3
            className={`text-base lg:text-lg font-bold transition-colors duration-300 line-clamp-1 ${
              isDisabled
                ? "text-gray-500 dark:text-gray-400"
                : "text-gray-900 group-hover:text-theme-color group-hover:tracking-wide dark:text-gray-100"
            }`}
          >
            {categoryName}
          </h3>
          <div
            className={`flex items-center transition-all duration-300 ${
              isDisabled
                ? "text-gray-400 dark:text-gray-500"
                : "text-theme-color group-hover:text-accent-color"
            }`}
          >
            <FiArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Bottom Glow Effect - Only for enabled categories */}
        {!isDisabled && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-theme-color to-accent-color transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
        )}
      </div>

      {/* Enhanced Border Effect - Only for enabled categories */}
      {!isDisabled && (
        <div className="absolute inset-0 border-2 border-transparent group-hover:border-accent-color rounded-2xl transition-all duration-500 opacity-0 group-hover:opacity-100" />
      )}

      {/* Corner Accent - Only for enabled categories */}
      {!isDisabled && (
        <div className="absolute top-0 right-0 w-0 h-0 border-l-[30px] border-l-transparent border-t-[30px] border-t-theme-color opacity-0 group-hover:opacity-20 transition-opacity duration-500" />
      )}
    </div>
  );

  // Conditionally wrap with Link or return the content directly
  if (isDisabled) {
    return cardContent;
  }

  return (
    <Link
      href={`/products?category=${categorySlug}`}
      className="block w-48 max-w-full"
    >
      {cardContent}
    </Link>
  );
};

const InfiniteCategoryGrid: React.FC<InfiniteCategoryGridProps> = ({
  initialCategories = [],
  totalProducts = 0,
  allProducts = [],
}) => {
  const storefront = useTranslations("Storefront");
  // allCategories is the full dataset (from API). categories is the paginated slice shown.
  const activeCategories = (initialCategories || []).filter(
    (category) => (category.count || 0) > 0
  );
  const [allCategories] = useState<Category[]>(activeCategories);
  const [categories, setCategories] = useState<Category[]>(
    activeCategories.slice(0, 12)
  );
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(activeCategories.length > 12);
  const [page, setPage] = useState(1);
  const [totalBrands, setTotalBrands] = useState(0);

  useEffect(() => {
    if (allProducts.length > 0) {
      const uniqueBrands = [...new Set(allProducts.map((p: any) => p.brand).filter(Boolean))];
      setTotalBrands(uniqueBrands.length);
    }
  }, [allProducts]);

  const loadMoreCategories = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);

    // Simulate API delay
    setTimeout(() => {
      const nextPageStart = page * 12;
      const nextPageEnd = (page + 1) * 12;
      const nextPageCategories = allCategories.slice(
        nextPageStart,
        nextPageEnd
      );

      if (nextPageCategories.length > 0) {
        setCategories((prev) => [...prev, ...nextPageCategories]);
        setPage((prev) => prev + 1);

        if (nextPageEnd >= allCategories.length) {
          setHasMore(false);
        }
      } else {
        setHasMore(false);
      }

      setLoading(false);
    }, 1000);
  }, [loading, hasMore, page, initialCategories]);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 1000
      ) {
        loadMoreCategories();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadMoreCategories]);

  return (
    <div >
      {/* Categories Grid */}
      {categories.length === 0 ? (
        <div className="rounded-2xl bg-gray-50 py-12 text-center">
          <p className="text-lg text-gray-600 dark:text-gray-300">
            {storefront("noCategoriesWithProducts")}
          </p>
        </div>
      ) : (
      <div className="flex flex-wrap justify-center gap-6">
        {categories.map((category, index) => (
          <div key={`${category.slug}-${index}`} className="w-48 max-w-full">
            <CategoryCard category={category} index={index} />
          </div>
        ))}

        {/* Loading Skeletons */}
        {loading &&
          Array.from({ length: 12 }).map((_, index) => (
            <CategorySkeleton key={`skeleton-${index}`} />
          ))}
      </div>
      )}

      {/* Loading/End Message */}
      <div className="text-center py-8">
        {loading && (
          <div className="flex items-center justify-center gap-2">
            <div className="w-6 h-6 border-2 border-theme-color border-t-transparent rounded-full animate-spin"></div>
            <span className="text-light-text">{storefront("loadingMoreCategories")}</span>
          </div>
        )}

        {activeCategories.length > 0 && !hasMore && !loading && (
          <div className="bg-gradient-to-r from-theme-color/10 to-accent-color/10 rounded-2xl p-8">
            <div className="text-2xl font-bold text-light-text mb-2">
              🎉 {storefront("allCategoriesSeen")}
            </div>
            <p className="text-light-text mb-6">
              {storefront("exploredCategories", {
                count: activeCategories.length,
              })}
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-theme-color hover:bg-accent-color text-theme-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
            >
              {storefront("browseAllProducts")}
              <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Call to Action - Only show if more categories available */}
      {hasMore && !loading && (
        <div className="text-center mt-12 bg-gradient-to-r from-theme-color/10 to-accent-color/10 rounded-2xl p-8">
          <h3 className="text-2xl font-bold text-light-text mb-2">
            {storefront("cannotFindProduct")}
          </h3>
          <p className="text-light-text mb-6">
            {storefront("browseOrSearch")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/products"
              className="bg-theme-color hover:bg-accent-color text-theme-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
            >
              {storefront("viewAllProducts")}
            </Link>
            <Link
              href="/products?search="
              className="bg-theme-white hover:bg-light-bg text-light-text px-6 py-3 rounded-lg font-medium border border-border-color transition-colors duration-200"
            >
              {storefront("searchProducts")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default InfiniteCategoryGrid;
