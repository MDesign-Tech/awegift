import Container from "@/components/Container";
import Link from "next/link";
import { generateSEO } from "@/lib/seo";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AboutPage");
  return generateSEO({
    title: `${t("title")} | AweGift`,
    description: t("subtitle"),
    url: "/about",
  });
}

export default async function AboutPage() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "AboutPage" });
  return (
    <Container className="py-4 md:py-8">
      <div className="">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold mb-4">
            {t("title")}
          </h1>
          <p className="text-light-text text-lg">
            {t("subtitle")}
          </p>
        </div>

        {/* Main Content */}
        <div className="grid gap-8 lg:gap-12">
          {/* Our Story */}
          <section className="bg-light-bg rounded-lg p-6 lg:p-8">
            <h2 className="text-2xl font-semibold text-theme-color mb-4">
              {t("storyTitle")}
            </h2>
            <p className="text-light-text leading-relaxed mb-4">
              {t("storyFirst")}
            </p>
            <p className="text-light-text leading-relaxed">
              {t("storySecond")}
            </p>
          </section>

          {/* Our Mission */}
          <section className="bg-theme-white border border-border-color rounded-lg p-6 lg:p-8">
            <h2 className="text-2xl font-semibold text-theme-color mb-4">
              {t("missionTitle")}
            </h2>
            <p className="text-light-text leading-relaxed">
              {t("missionBody")}
            </p>
          </section>

          {/* What Sets Us Apart */}
          <section className="bg-light-bg rounded-lg p-6 lg:p-8">
            <h2 className="text-2xl font-semibold text-theme-color mb-6">
              {t("differentTitle")}
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-theme-color rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">
                    {t("qualityTitle")}
                  </h3>
                  <p className="text-light-text text-sm">
                    {t("qualityBody")}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-theme-color rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">
                    {t("deliveryTitle")}
                  </h3>
                  <p className="text-light-text text-sm">
                    {t("deliveryBody")}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-theme-color rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">
                    {t("supportTitle")}
                  </h3>
                  <p className="text-light-text text-sm">
                    {t("supportBody")}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-theme-color rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">
                    {t("secureTitle")}
                  </h3>
                  <p className="text-light-text text-sm">
                    {t("secureBody")}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Our Team */}
          <section className="bg-theme-white border border-border-color rounded-lg p-6 lg:p-8">
            <h2 className="text-2xl font-semibold text-theme-color mb-4">
              {t("teamTitle")}
            </h2>
            <p className="text-light-text leading-relaxed mb-4">
              {t("teamFirst")}
            </p>
            <p className="text-light-text leading-relaxed">
              {t("teamSecond")}
            </p>
          </section>

          {/* Call to Action */}
          <section className="text-center bg-sky-color/10 rounded-lg p-6 lg:p-8">
            <h2 className="text-2xl font-semibold text-theme-color mb-4">
              {t("shopTitle")}
            </h2>
            <p className="text-light-text mb-6">
              {t("shopBody")}
            </p>
            <Link
              href="/products"
              className="inline-block bg-theme-color text-theme-white px-6 py-3 rounded-lg hover:bg-theme-color/90 transition-colors duration-200 font-medium"
            >
              {t("browseProducts")}
            </Link>
          </section>
        </div>
      </div>
    </Container>
  );
}
