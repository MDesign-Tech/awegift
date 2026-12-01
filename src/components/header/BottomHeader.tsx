"use client";

import Container from "../Container";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { FiChevronDown } from "react-icons/fi";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getLocalizedCategoryName } from "@/lib/category-localization";
import { getProductLocale } from "@/lib/product-localization";

interface CategoryItem {
  id?: string;
  name: string;
  slug: string;
  image?: string;
}

const bottomLinks = [
  { title: "Home", href: "/" },
  { title: "Products", href: "/products" },
  // { title: "Our Services", href: "/m" },
  { title: "Contact", href: "/contact" },
];

const BottomHeader = () => {
  const t = useTranslations('Navigation');
  const storefront = useTranslations('Storefront');
  const locale = getProductLocale(useLocale());
  const pathname = usePathname();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories");
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data)) {
          setCategories(data);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setIsDropdownOpen(false);
  }, [pathname]);

  return (
    <div className="border-b border-b-gray-400 dark:border-gray-700">
      <Container className="flex items-center justify-between py-2">
        <div className="text-[10px] md:text-xs font-medium flex items-center gap-5 uppercase">
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="flex items-center gap-1 text-gray-700 transition-colors duration-200 hover:text-theme-color dark:text-gray-300"
              aria-expanded={isDropdownOpen}
            >
              {t('categories').toUpperCase()}
              <FiChevronDown
                className={`w-3 h-3 text-current transition-transform duration-200 ${isDropdownOpen ? "rotate-90" : "rotate-0"} relative -top-0.5`}
              />
            </button>

            {isDropdownOpen && (
              <div className="absolute left-0 top-full z-50 mt-2 w-80 min-w-[18rem] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900">
                <div className="max-h-72 overflow-y-auto">
                  {categories.length > 0 ? (
                    categories.slice(0, 5).map((category) => (
                      <Link
                        key={category.slug}
                        href={`/products?category=${category.slug}`}
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
                      >
                        <div className="aspect-[3/4] h-12 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={getLocalizedCategoryName(category, locale)}
                              className="block h-full w-full object-cover object-center"
                              loading="lazy"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-gray-500 dark:text-gray-400">
                              {storefront('noImage')}
                            </div>
                          )}
                        </div>
                        <span>{getLocalizedCategoryName(category, locale)}</span>
                      </Link>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {storefront('noCategoriesAvailable')}
                    </div>
                  )}
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700" />
                <Link
                  href="/categories"
                  className="block w-full bg-gray-50 px-4 py-3 text-center text-sm font-semibold text-gray-900 transition-colors duration-200 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setIsDropdownOpen(false)}
                >
                  {storefront('allCategories')}
                </Link>
              </div>
            )}
          </div>

          {bottomLinks.map((item) => {
            const cleanPath = pathname.replace(/^\/(en|fr|rw)(?=\/|$)/, '') || '/';
            const isActive = cleanPath === item.href;
            const label = item.href === '/' ? t('home') : item.href === '/products' ? t('products') : t('contact');
            return (
              <Link
                key={item.title}
                href={item.href}
                className={`transition-colors duration-200 ${
                  isActive
                    ? "text-theme-color font-bold"
                    : "text-gray-700 hover:text-theme-color dark:text-gray-300"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <a
          href="https://wa.me/250781990310?text=Hello%20I%20would%20like%20to%20inquire%20about%20your%20products"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-[#25D366] text-sm font-medium transition-colors duration-200"
        >
          <FaWhatsapp className="text-lg" />
          {t('contact')}
        </a>
      </Container>
    </div>
  );
};

export default BottomHeader;
