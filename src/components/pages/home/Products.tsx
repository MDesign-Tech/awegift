import type { ProductType } from "../../../../type";
import { getCatalogProducts } from "@/lib/firebase/catalogCache";
import { isProductPubliclyVisible } from "@/lib/productPricing";
import ProductSection from "./ProductSection";

export default async function Products() {
  try {
    const products = await getCatalogProducts<ProductType>();
    const featuredProducts = products.filter(
      (product) => isProductPubliclyVisible(product) && product.isFeatured === true
    );

    return (
      <ProductSection
        title="Products"
        subtitle="Our most popular products loved by customers"
        products={featuredProducts}
        viewMoreLink="/products"
      />
    );
  } catch (error) {
    console.error("Error fetching homepage featured products:", error);
    return (
      <ProductSection
        title="Products"
        subtitle="Our most popular products loved by customers"
        products={[]}
        viewMoreLink="/products"
      />
    );
  }
}
