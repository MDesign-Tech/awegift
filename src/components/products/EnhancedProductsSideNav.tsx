"use client";
import { useState } from "react";
import { FaFilter, FaChevronDown, FaChevronUp } from "react-icons/fa";

import Category from "./Category";
import Color from "./Color";
import Price from "./Price";
import Brand from "./Brand";
import {useTranslations} from "next-intl";

interface EnhancedProductsSideNavProps {
  categories?: any[];
  brands?: string[];
  colors?: Array<{ title: string; base: string }>;
  priceBounds?: { min: number; max: number };
  totalProducts?: number;
}

const EnhancedProductsSideNav = ({
  categories = [],
  brands = [],
  colors = [],
  priceBounds = { min: 0, max: 0 },
  totalProducts = 0,
}: EnhancedProductsSideNavProps) => {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const t = useTranslations('Products');

  return (
    <div className="w-full bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Mobile Filter Toggle Header */}
      <div className="lg:hidden">
        <button
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          className="w-full bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-2">
            <FaFilter className="w-4 h-4 text-gray-600" />
            <h2 className="font-semibold text-gray-900">{t('filter')}</h2>
          </div>
          {isFiltersOpen ? (
            <FaChevronUp className="w-4 h-4 text-gray-600" />
          ) : (
            <FaChevronDown className="w-4 h-4 text-gray-600" />
          )}
        </button>
      </div>

      {/* Desktop Filter Header */}
      <div className="hidden lg:block bg-gray-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <FaFilter className="w-4 h-4 text-gray-600" />
          <h2 className="font-semibold text-gray-900">{t('filter')}</h2>
        </div>
      </div>

      {/* Filter Content */}
      <div className={`${isFiltersOpen ? "block" : "hidden"} lg:block`}>
        <div className="p-4">
          <Category categories={categories} totalProducts={totalProducts} />
          <Color colors={colors} />
          <Brand brands={brands} />
          <Price priceBounds={priceBounds} />
        </div>
      </div>
    </div>
  );
};

export default EnhancedProductsSideNav;
