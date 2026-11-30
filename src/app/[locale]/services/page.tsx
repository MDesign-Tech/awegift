import Container from "@/components/Container";
import { generateSEO } from "@/lib/seo";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "ServicesPage" });
  return generateSEO({
    title: `${t("title")} | AweGift`,
    description: t("underConstruction"),
    url: "/services",
  });
}

export default async function ServicesPage() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "ServicesPage" });
  return (
    <Container className="py-4 md:py-8">
      <h1>{t("title")}</h1>
      <p>{t("underConstruction")}</p>
    </Container>
  )
}