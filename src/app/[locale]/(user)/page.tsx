import Banner from "@/components/pages/home/Banner";
import Products from "@/components/pages/home/Products";
import DynamicFeaturedCategories from "@/components/pages/home/DynamicFeaturedCategories";
import ServicesPromotion from "@/components/pages/home/ServicesPromotion";
import FAQClient from "@/components/FAQClient";
import SectionDivider from "@/components/ui/SectionDivider";
import JsonLd from "@/components/JsonLd";
import { SITE_URL } from "@/lib/seo";
import { Suspense } from "react";
import CategoriesSkeleton from "@/components/skeletons/CategoriesSkeleton";
import ProductSectionSkeleton from "@/components/skeletons/ProductSectionSkeleton";
import { getLocale, getTranslations } from "next-intl/server";

export default async function Home() {
  const locale = await getLocale();
  const homeTranslations = await getTranslations({ locale, namespace: "Home" });
  const homeSections = await getTranslations({ locale, namespace: "HomeSections" });
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "AweGift",
        url: `${SITE_URL}/${locale}`,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/AWEGIFT%20LOGO.svg`,
        },
        image: `${SITE_URL}/og-image.svg`,
        description:
          "AweGift is your online showroom for personalized products, custom printing, branding materials, packaging, promotional products, corporate gifts and supplies in Rwanda.",
        email: "support@aweegift.com",
        telephone: "+250781990310",
        areaServed: {
          "@type": "Country",
          name: "Rwanda",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: "AweGift",
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: locale,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/${locale}/products?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <main>
      <JsonLd data={structuredData} />
      <Banner />

      {/* Featured Categories Section */}
      <Suspense fallback={<CategoriesSkeleton />}>
        <DynamicFeaturedCategories />
      </Suspense>

      {/* <ServicesPromotion /> */}

      <SectionDivider />

      {/* Products Section */}
      <Suspense
        fallback={
          <ProductSectionSkeleton
            title={homeTranslations("featured")}
            subtitle={homeSections("featuredDescription")}
          />
        }
      >
        <Products />
      </Suspense>

      <SectionDivider />

      {/* Frequently Asked Questions Section */}
      <FAQClient />
    </main>
  );
}
