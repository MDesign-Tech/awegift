import Container from "@/components/Container";
import { ProductType } from "../../../../../../type";
import ProductPurchasePanel from "@/components/ProductPurchasePanel";
import { DataFetchError, getData } from "@/app/(user)/helpers";
import ProductImages from "@/components/ProductImages";
import { paymentImage } from "@/assets";
import { MdStar } from "react-icons/md";
import ProductFeatures from "@/components/ProductFeatures";
import ProductSpecifications from "@/components/ProductSpecifications";
import RelatedProducts from "@/components/RelatedProducts";
import ProductActionsClient from "@/components/ProductActionsClient";
import { notFound } from "next/navigation";
import { generateSEO, getCanonicalUrl, SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import { getProductPriceBounds } from "@/lib/productPricing";
import JsonLd from "@/components/JsonLd";
import {getLocale, getTranslations} from 'next-intl/server';
import {getLocalizedProductText} from '@/lib/product-localization';
import { getLocalizedCategoryName } from "@/lib/category-localization";
import { getProductLocale } from "@/lib/product-localization";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const locale = getProductLocale(await getLocale());
  try {
    const product: ProductType = await getData(`/api/products/${id}`);
    const productTitle = getLocalizedProductText(product, locale, "title");
    const localizedSeo = product.localizedContent?.[locale];
    const title = localizedSeo?.seoTitle || (locale === "en" ? product.seoTitle : undefined) || `${productTitle} | AweGift`;
    const description =
      localizedSeo?.metaDescription || (locale === "en" ? product.metaDescription : undefined) ||
      getLocalizedProductText(product, locale, "description") ||
      productTitle;
    const image = (locale === "en" ? product.socialSharingImage : undefined) || product.images?.[0] || product.thumbnail || undefined;
    const path = `/${locale}/products/${encodeURIComponent(id)}`;
    const fallbackCanonical = getCanonicalUrl(path);
    const canonical = getCanonicalUrl(path, locale === "en" ? product.canonicalUrl : undefined);
    const metadata = generateSEO({
      title,
      description,
      image,
      url: canonical,
      locale,
      keywords: locale === "en" ? product.seoKeywords : undefined,
      noindex: product.seoIndexable === false,
    });
    const languages: Record<string, string> = { "x-default": fallbackCanonical };
    for (const language of ["en", "fr", "rw"] as const) {
      const content = product.localizedContent?.[language];
      if (language === "en" || ((content?.title || content?.name) && content?.description)) {
        languages[language] = language === "en" ? canonical : new URL(`/${language}/products/${encodeURIComponent(id)}`, SITE_URL).href;
      }
    }
    return { ...metadata, alternates: { canonical, languages } };
  } catch (error) {
    return generateSEO({
      title: "Product | AweGift",
      description: "View product information from AweGift.",
      url: `/${locale}/products/${encodeURIComponent(id)}`,
      locale,
      noindex: true,
    });
  }
}

const SingleProductPage = async ({ params }: Props) => {
  const { id } = await params;
  const locale = getProductLocale(await getLocale());
  const nav = await getTranslations('Navigation');
  const storefront = await getTranslations("Storefront");
  let product: ProductType;
  try {
    product = await getData(`/api/products/${id}`);
  } catch (error) {
    if (error instanceof DataFetchError && error.status === 404) {
      notFound();
    }
    throw error;
  }
  const productTitle = getLocalizedProductText(product, locale, 'title');
  const productDescription = getLocalizedProductText(product, locale, 'description');

  // Fetch related products for the same category
  const allProductsData = await getData(`/api/products?limit=0`);
  const allProducts: ProductType[] = allProductsData.products || [];

  const productUrl = `${SITE_URL}/${locale}/products/${encodeURIComponent(id)}`;
  const productImages = [
    product.thumbnail,
    ...(product.images || []),
  ].filter((image, index, images): image is string =>
    Boolean(image) && images.indexOf(image) === index
  );
  const sellingBounds = getProductPriceBounds(product);
  const offer =
    sellingBounds && product.currency
      ? {
          "@type": sellingBounds.min === sellingBounds.max ? "Offer" : "AggregateOffer",
          url: productUrl,
          ...(sellingBounds.min === sellingBounds.max
            ? { price: sellingBounds.min }
            : { lowPrice: sellingBounds.min, highPrice: sellingBounds.max }),
          priceCurrency: product.currency,
          ...(({
            in_stock: "https://schema.org/InStock",
            out_of_stock: "https://schema.org/OutOfStock",
            preorder: "https://schema.org/PreOrder",
            backorder: "https://schema.org/BackOrder",
          } as const)[product.stockStatus as "in_stock" | "out_of_stock" | "preorder" | "backorder"]
            ? { availability: ({
                in_stock: "https://schema.org/InStock",
                out_of_stock: "https://schema.org/OutOfStock",
                preorder: "https://schema.org/PreOrder",
                backorder: "https://schema.org/BackOrder",
              } as const)[product.stockStatus as "in_stock" | "out_of_stock" | "preorder" | "backorder"] }
            : product.enableStockManagement === true && typeof product.stock === "number"
              ? { availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" }
              : {}),
        }
      : undefined;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        url: productUrl,
        name: productTitle,
        ...(productDescription ? { description: productDescription } : {}),
        ...(productImages.length ? { image: productImages } : {}),
        ...(product.sku ? { sku: product.sku } : {}),
        ...(product.brand
          ? { brand: { "@type": "Brand", name: product.brand } }
          : {}),
        ...(product.categories?.length
          ? { category: product.categories.join(", ") }
          : {}),
        ...(offer ? { offers: offer } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: nav('home'), item: `${SITE_URL}/${locale}` },
          {
            "@type": "ListItem",
            position: 2,
            name: nav('products'),
            item: `${SITE_URL}/${locale}/products`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: productTitle,
            item: productUrl,
          },
        ],
      },
    ],
  };

  return (
    <div>
      <JsonLd data={structuredData} />
      <Container className="flex flex-col gap-10 py-10  border-1 rounded-xl mt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Product Image */}
          <ProductImages 
            images={product?.images}
            thumbsail={product?.thumbnail}
            productName={productTitle}
            imageAltText={product.imageAltText}
          />
          {/* Product Details */}
          <div className="flex flex-col gap-4 ">
            <h1 className="text-3xl font-bold">{productTitle}</h1>
            <div className="flex items-center justify-between">
              <ProductPurchasePanel product={product} />
              {/* Client actions: favorite, copy link */}
              <ProductActionsClient product={product} />
            </div>
            <div>
              <p className="text-sm tracking-wide">{productDescription}</p>
              <p className="text-base">{product?.warrantyInformation}</p>
            </div>
            {/* <p>
              <span className="font-bold">Brand:</span> <span className="font-medium">{product?.brand}</span>
            </p> */}
            <p>
              <span className="font-bold">{storefront("category")}: </span> 
              <span className="font-medium capitalize">
                {product?.categories && product.categories.length > 0
                  ? product.categories.map((category) =>
                      getLocalizedCategoryName({ name: category }, locale)
                    ).join(", ")
                  : storefront("noCategory")}
              </span>
            </p>


            {/* <div className="bg-[#f7f7f7] p-5 rounded-md flex flex-col items-center justify-center gap-2">
              <img
                src={paymentImage.src}
                alt="payment"
                className="w-auto object-cover"
              />
              <p className="font-semibold">Guaranteed safe & secure checkout</p>
            </div> */}
          </div>
        </div>

        {/* Product Specifications */}
        {/* <div className="w-full">
          <ProductSpecifications product={product} />
        </div> */}
      </Container>

      {/* Product Features Section */}
      <Container>
        <ProductFeatures />
      </Container>

      {/* Related Products Section */}
      <Container>
        <RelatedProducts
          products={allProducts}
          currentProductId={product?.id}
          category={
            product?.categories && product.categories.length > 0
              ? product.categories[0]
              : ""
          }
        />
      </Container>
    </div>
  );
};

export default SingleProductPage;
