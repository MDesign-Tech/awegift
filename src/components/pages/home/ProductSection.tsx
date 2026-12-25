"use client";

import Container from "../../Container";
import { ProductType } from "../../../../type";
import ProductCard from "../../ProductCard";
import { useTranslations } from "next-intl";
import ViewAllButton from "./ViewAllButton";

interface Props {
  title: string;
  products: ProductType[];
  viewMoreLink: string;
  subtitle?: string;
}

const ProductSection = ({ title, products, viewMoreLink, subtitle }: Props) => {
  const storefront = useTranslations("Storefront");
  // Limit to 8 products for homepage display
  const displayProducts = products?.slice(0, 8) || [];

  return (
    <Container className="py-4 sm:py-8">
      <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 text-center sm:text-left">
          <h2 className="mb-2 text-3xl font-bold text-gray-900 md:text-4xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mx-auto max-w-2xl px-2 text-sm text-gray-600 sm:mx-0 sm:px-0 sm:text-left md:text-base">{subtitle}</p>
          )}
        </div>
        <div className="flex justify-center sm:justify-end">
          <ViewAllButton href={viewMoreLink}>
            {storefront("viewAllProducts")}
          </ViewAllButton>
        </div>
      </div>

      {displayProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {displayProducts.map((product: ProductType) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-gray-500 text-lg">
            {storefront("noProductsAvailable")}
          </p>
        </div>
      )}
      <div className="mt-6 flex justify-center sm:mt-8 sm:justify-end">
        <ViewAllButton href={viewMoreLink}>
          {storefront("viewAllProducts")}
        </ViewAllButton>
      </div>
    </Container>
  );
};

export default ProductSection;
