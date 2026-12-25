import Container from "@/components/Container";
import EnhancedProductsSideNav from "@/components/products/EnhancedProductsSideNav";
import { getData } from "../helpers";
import InfiniteProductList from "@/components/products/InfiniteProductList";
import Link from "next/link";
import { generateSEO, getCanonicalUrl, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import {getLocale, getTranslations} from "next-intl/server";
import { getLocalizedCategoryName } from "@/lib/category-localization";
import { getProductLocale } from "@/lib/product-localization";
import { getCatalogCategories, getCatalogProducts } from "@/lib/firebase/catalogCache";
import { getCustomerFacingCategories } from "@/lib/customerCategoryVisibility";
import type { CategoryType, ProductType } from "../../../../../type";

interface Props {
  searchParams: Promise<{
    category?: string | string[];
    search?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    min_price?: string;
    max_price?: string;
    color?: string;
    sort?: string;
    page?: string;
  }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const locale = await getLocale();
  const t = await getTranslations({locale, namespace: 'Products'});
  const categories = params.category
    ? Array.isArray(params.category)
      ? params.category
      : [params.category]
    : [];
  const isCategoryLanding =
    categories.length > 0 &&
    !params.search &&
    !params.brand &&
    !params.minPrice &&
    !params.maxPrice &&
    !params.min_price &&
    !params.max_price &&
    !params.color &&
    !params.sort &&
    !params.page;
  const categoryLabel = categories
    .map((category) =>
      getLocalizedCategoryName({ slug: category }, getProductLocale(locale))
    )
    .join(", ");
  const categoryRecords = categories.length === 1
    ? await Promise.all([
        getCatalogCategories<CategoryType>(),
        getCatalogProducts<ProductType>(),
      ])
        .then(([allCategories, products]) =>
          getCustomerFacingCategories(allCategories, products),
        )
        .catch(() => [])
    : [];
  const selectedCategory = categoryRecords.find((category) =>
    category.slug?.toLowerCase() === categories[0]?.toLowerCase() ||
    category.name?.toLowerCase() === categories[0]?.toLowerCase()
  );
  const localizedCategory = selectedCategory?.localizedContent?.[getProductLocale(locale)];
  const title = isCategoryLanding
    ? localizedCategory?.seoTitle || (locale === "en" ? selectedCategory?.seoTitle : undefined) || `Shop ${categoryLabel} Products | AweGift`
    : `${t('title')} | AweGift`;
  const description = isCategoryLanding
    ? localizedCategory?.metaDescription || (locale === "en" ? selectedCategory?.metaDescription : undefined) || localizedCategory?.description || `Browse ${categoryLabel} products at AweGift, your online showroom for personalized products, printing and branding in Rwanda.`
    : t('seoDescription');
  const categoryQuery = new URLSearchParams();
  categories.forEach((category) => categoryQuery.append("category", category));
  const categoryPath = `/products?${categoryQuery.toString()}`;
  const canonicalUrl = getCanonicalUrl(
    isCategoryLanding ? `/${locale}${categoryPath}` : `/${locale}/products`,
    locale === "en" && isCategoryLanding ? selectedCategory?.canonicalUrl : undefined,
  );

  const metadata = generateSEO({
    title,
    description,
    url: canonicalUrl,
    image: (locale === "en" ? selectedCategory?.socialSharingImage : undefined) || selectedCategory?.image || undefined,
    keywords: locale === "en" ? selectedCategory?.seoKeywords : undefined,
    locale: getProductLocale(locale),
    noindex:
      (isCategoryLanding && (categories.length !== 1 || !selectedCategory || selectedCategory.seoIndexable === false)) || (!isCategoryLanding &&
      Boolean(
        params.search ||
          params.category ||
          params.brand ||
          params.minPrice ||
          params.maxPrice ||
          params.min_price ||
          params.max_price ||
          params.color ||
          params.sort ||
          params.page
      )),
  });
  if (!isCategoryLanding || !selectedCategory) return metadata;
  const englishUrl = getCanonicalUrl(`/en${categoryPath}`, selectedCategory.canonicalUrl);
  const languages: Record<string, string> = { en: englishUrl, "x-default": englishUrl };
  for (const language of ["fr", "rw"] as const) {
    const content = selectedCategory.localizedContent?.[language];
    if (content?.name && content.description) {
      languages[language] = new URL(`/${language}${categoryPath}`, SITE_URL).href;
    }
  }
  return { ...metadata, alternates: { canonical: canonicalUrl, languages } };
}




const ProductsPage = async ({ searchParams }: Props) => {
  // Await searchParams for Next.js 15 compatibility
  const params = await searchParams;
  const locale = await getLocale();
  const t = await getTranslations({locale, namespace: 'Products'});
  const nav = await getTranslations({locale, namespace: 'Navigation'});


  const query = new URLSearchParams({ limit: "12" });
  if (params.search) query.set("q", params.search);
  if (params.brand) query.set("brand", params.brand);
  if (params.color) query.set("color", params.color);
  if (params.sort) query.set("sort", params.sort);
  const minPrice = params.min_price ?? params.minPrice;
  const maxPrice = params.max_price ?? params.maxPrice;
  if (minPrice) query.set("min_price", minPrice);
  if (maxPrice) query.set("max_price", maxPrice);
  if (params.category) {
    (Array.isArray(params.category) ? params.category : [params.category]).forEach((category) =>
      query.append("category", category)
    );
  }

  // Send only the current product page to the browser; filtering and sorting
  // happen in the API, with compact facets for the filter controls.
  const [productsData, categoriesData] = await Promise.all([
    getData(`/api/products?${query.toString()}`),
    getData(`/api/categories`), // Get categories from admin API
  ]);
  const products = productsData.products || [];
  const facets = productsData.facets || {};

  // Get the page title based on category
  const getPageTitle = () => {
    if (params.category) {
      const categories = Array.isArray(params.category) ? params.category : [params.category];
      const regularCategories = categories

      // If multiple categories or regular categories
      if (regularCategories.length > 0) {
        if (regularCategories.length === 1) {
          const singleRegularCategory = regularCategories[0] as string;
          return `${singleRegularCategory.charAt(0).toUpperCase() + singleRegularCategory.slice(1)} Products`;
        } else {
          return t('filteredTitle');
        }
      }

      // Multiple special categories
      return t('specialTitle');
    }
    if (params.search) {
      return t('searchResults', {query: params.search});
    }
    return t('all');
  };

  return (
    <Container className="py-4 sm:py-8">
      {/* Page Header */}
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
          {getPageTitle()}
        </h1>

        {/* Breadcrumb */}
        <nav className="text-xs sm:text-sm">
          <ol className="flex items-center space-x-2 text-gray-500">
            <li>
              <Link href="/" className="hover:text-gray-700">
                {nav('home')}
              </Link>
            </li>
            <li>/</li>
            <li>
              <Link href="/products" className="hover:text-gray-700">
                {nav('products')}
              </Link>
            </li>
            {(params.category && (Array.isArray(params.category) ? params.category.length > 0 : params.category.trim() !== "")) && (
              <>
                <li>/</li>
                <li className="text-gray-900 font-medium">{getPageTitle()}</li>
              </>
            )}
          </ol>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
        {/* Sidebar Filters */}
        <div className="w-full lg:w-1/5 order-1 lg:order-1">
          <EnhancedProductsSideNav
            categories={categoriesData}
            brands={facets.brands || []}
            colors={facets.colors || []}
            priceBounds={facets.priceBounds || { min: 0, max: 0 }}
            totalProducts={facets.totalProducts || 0}
          />
        </div>

        {/* Products Section */}
        <div className="flex-1 min-w-0 order-2 lg:order-2">
          <InfiniteProductList
            products={products}
            currentSort={params.sort || "default"}
            totalCount={productsData.total || 0}
            initialHasMore={productsData.hasMore === true}
          />
        </div>
      </div>
    </Container>
  );
};

export default ProductsPage;
