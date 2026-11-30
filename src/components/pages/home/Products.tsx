import type { ProductType } from "../../../../type";
import { getCatalogProducts } from "@/lib/firebase/catalogCache";
import { isProductPubliclyVisible } from "@/lib/productPricing";
import ProductSection from "./ProductSection";
import { getLocale, getTranslations } from "next-intl/server";

export default async function Products() {
  const locale = await getLocale();
  const home = await getTranslations({ locale, namespace: "Home" });
  const sections = await getTranslations({ locale, namespace: "HomeSections" });

  try {
    const products = await getCatalogProducts<ProductType>();
    const featuredProducts = products.filter(
      (product) => isProductPubliclyVisible(product) && product.isFeatured === true
    );

    return (
      <ProductSection
        title={home("featured")}
        subtitle={sections("featuredDescription")}
        products={featuredProducts}
        viewMoreLink="/products"
      />
    );
  } catch (error) {
    console.error("Error fetching homepage featured products:", error);
    return (
      <ProductSection
        title={home("featured")}
        subtitle={sections("featuredDescription")}
        products={[]}
        viewMoreLink="/products"
      />
    );
  }
}
