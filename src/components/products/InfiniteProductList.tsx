"use client";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import EnhancedProductCard from "../EnhancedProductCard";
import ActiveFilters from "./ActiveFilters";
import { BsGridFill } from "react-icons/bs";
import { ImList } from "react-icons/im";
import { FiLoader } from "react-icons/fi";
import { getProductSortPrice } from "@/lib/productPricing";

interface InfiniteProductListProps {
  products: any[];
  currentSort: string;
  itemsPerPage?: number;
  totalCount: number;
  initialHasMore: boolean;
}

const InfiniteProductList = ({
  products,
  currentSort,
  itemsPerPage = 12,
  totalCount,
  initialHasMore,
}: InfiniteProductListProps) => {
  const [displayedProducts, setDisplayedProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadError, setLoadError] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const observer = useRef<IntersectionObserver | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  // Sort products
  const sortProducts = useCallback(
    (productsToSort: any[]) => {
      const sorted = [...productsToSort];
      switch (currentSort) {
        case "price-low":
          return sorted.sort((a, b) => {
            const left = getProductSortPrice(a);
            const right = getProductSortPrice(b);
            if (!Number.isFinite(left)) return Number.isFinite(right) ? 1 : 0;
            if (!Number.isFinite(right)) return -1;
            return left - right;
          });
        case "price-high":
          return sorted.sort((a, b) => {
            const left = getProductSortPrice(a, "max");
            const right = getProductSortPrice(b, "max");
            if (!Number.isFinite(left)) return Number.isFinite(right) ? 1 : 0;
            if (!Number.isFinite(right)) return -1;
            return right - left;
          });
        case "name-asc":
          return sorted.sort((a, b) => a.title.localeCompare(b.title));
        case "name-desc":
          return sorted.sort((a, b) => b.title.localeCompare(a.title));
        case "rating":
          return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        default:
          return sorted;
      }
    },
    [currentSort]
  );

  const sortedAllProducts = useMemo(() => sortProducts(products), [products, sortProducts]);

  // Reset when products or sorting change so each page follows the same order.
  useEffect(() => {
    setDisplayedProducts(sortedAllProducts.slice(0, itemsPerPage));
    setHasMore(initialHasMore);
    setLoadError("");
  }, [sortedAllProducts, itemsPerPage, initialHasMore]);

  // Handle sort change
  const handleSortChange = (sortValue: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (sortValue === "default") {
      params.delete("sort");
    } else {
      params.set("sort", sortValue);
    }
    router.replace(`/products?${params.toString()}`, { scroll: false });
  };

  // Load more products
  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore || loadError) return;

    setIsLoading(true);
    try {
      const params = new URLSearchParams(queryString);
      if (params.has("search") && !params.has("q")) params.set("q", params.get("search") || "");
      params.delete("search");
      params.set("limit", String(itemsPerPage));
      params.set("offset", String(displayedProducts.length));
      const response = await fetch(`/api/products?${params.toString()}`);
      if (!response.ok) throw new Error("Could not load more products.");
      const data = await response.json();
      setDisplayedProducts((current) => [...current, ...(data.products || [])]);
      setHasMore(data.hasMore === true);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load more products.");
    } finally {
      setIsLoading(false);
    }
  }, [displayedProducts.length, hasMore, isLoading, itemsPerPage, loadError, queryString]);

  // Intersection Observer for infinite scroll
  const lastProductElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoading || loadError) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMore();
        }
      });
      if (node) observer.current.observe(node);
    },
    [isLoading, hasMore, loadMore, loadError]
  );

  const sortedProducts = displayedProducts;

  const sortOptions = [
    { value: "default", label: "Default" },
    { value: "price-low", label: "Price: Low to High" },
    { value: "price-high", label: "Price: High to Low" },
    { value: "name-asc", label: "Name: A to Z" },
    { value: "name-desc", label: "Name: Z to A" },
  ];

  return (
    <div className="space-y-6">
      {/* Active Filters */}
      <ActiveFilters />

      {/* Header with controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-4 bg-white border border-gray-200 rounded-lg">
        <div className="text-sm text-gray-600">
          Showing {Math.min(displayedProducts.length, totalCount)} of {totalCount} products
        </div>

        <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="sort"
              className="text-sm text-gray-600 whitespace-nowrap"
            >
              Sort by:
            </label>
            <select
              id="sort"
              value={currentSort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent-color focus:border-transparent"
            >
              {sortOptions.map((option) => (
                <option className="" key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded ${viewMode === "grid"
                  ? "bg-accent-color text-white"
                  : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                }`}
              title="Grid View"
            >
              <BsGridFill className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded ${viewMode === "list"
                  ? "bg-accent-color text-white"
                  : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                }`}
              title="List View"
            >
              <ImList className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Products Grid/List */}
      <div
        className={
          viewMode === "grid"
            ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6"
            : "space-y-4"
        }
      >
        {sortedProducts.map((product, index) => (
          <div
            key={`${product.id}-${index}`}
            ref={
              index === sortedProducts.length - 1 ? lastProductElementRef : null
            }
            className={viewMode === "list" ? "w-full" : ""}
          >
            <EnhancedProductCard product={product} view={viewMode} />
          </div>
        ))}
      </div>

      {/* Loading indicator */}
      {isLoading && (
        <div className="flex justify-center items-center py-8">
          <FiLoader className="animate-spin text-theme-color mr-2 h-4 w-4" />
          <span className="ml-2 text-gray-600">Loading more products...</span>
        </div>
      )}

      {loadError && (
        <div className="flex items-center justify-center gap-3 py-4 text-sm text-red-600" role="alert">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => setLoadError("")}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* No more products message */}
      {!hasMore && totalCount > itemsPerPage && (
        <div className="text-center py-8 text-gray-500">
          You&apos;ve reached the end of the products list.
        </div>
      )}

      {/* No products found */}
      {totalCount === 0 && products.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            No products found matching your criteria.
          </p>
        </div>
      )}
    </div>
  );
};

export default InfiniteProductList;
