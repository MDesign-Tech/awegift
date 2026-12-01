"use client";

import React from "react";
import Container from "@/components/Container";

const CategoriesSkeleton = () => {
  return (
    <section className="bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
      <Container className="container mx-auto py-4 sm:py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 dark:text-gray-100">
            Shop by Category
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto dark:text-gray-300">
            Discover our diverse range of products across various categories
          </p>
        </div>

        {/* Skeleton Carousel */}
        <div className="mx-auto max-w-full">
          <div className="flex flex-wrap justify-center gap-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="w-[calc(50%-0.5rem)] max-w-[15rem] sm:w-48 md:w-52"
              >
                <div className="group">
                  <div className="relative mb-3 aspect-[3/4] animate-pulse overflow-hidden rounded-lg border border-gray-200 bg-gradient-to-br from-gray-200 to-gray-300 shadow-md dark:border-gray-700 dark:from-gray-800 dark:to-gray-900">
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

        {/* View All Categories Link Skeleton */}
        <div className="text-center mt-8">
          <div className="inline-flex items-center rounded-full bg-gray-300 px-6 py-3 text-gray-300 animate-pulse dark:bg-gray-700 dark:text-gray-700">
            View All Categories
            <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default CategoriesSkeleton;