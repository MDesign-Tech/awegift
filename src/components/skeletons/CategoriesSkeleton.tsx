"use client";

import React from "react";

const CategoriesSkeleton = () => {
  return (
    <section className="bg-gradient-to-b from-gray-50 to-white py-12 md:py-16 dark:from-gray-950 dark:to-gray-900">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8 text-center md:mb-12">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl dark:text-gray-100">
            Shop by Category
          </h2>
          <p className="mx-auto max-w-2xl text-gray-600 dark:text-gray-300">
            Discover our diverse range of products across various categories
          </p>
          <div
            aria-hidden="true"
            className="mx-auto mt-6 h-11 w-52 animate-pulse rounded-full bg-theme-color/30"
          />
        </div>

        {/* Skeleton Carousel */}
        <div className="mx-auto max-w-full">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="w-full"
              >
                <div className="group">
                  <div className="relative aspect-[4/5] animate-pulse overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-gray-200 to-gray-300 shadow-md dark:border-gray-700 dark:from-gray-800 dark:to-gray-900">
                    <div className="h-full w-full bg-gray-200 dark:bg-gray-800" />
                  </div>
                  <div className="space-y-1 px-2 text-center">
                    <div className="mx-auto h-3 w-16 animate-pulse rounded bg-gray-300 dark:bg-gray-700" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default CategoriesSkeleton;
