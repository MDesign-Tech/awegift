"use client";

import Container from "./Container";
import { logo } from "@/assets";
import SocialLink from "./SocialLink";
import Title from "./Title";
import { FaFacebook } from "react-icons/fa";
import Link from "next/link";
import Image from "next/image";
import { GoDotFill } from "react-icons/go";
import { BsEnvelopeAt } from "react-icons/bs";
import { GrLocation } from "react-icons/gr";
import { useTranslations } from "next-intl";

const navigationLinks = [
  { key: "home", href: "/" },
  { key: "products", href: "/products" },
  { key: "services", href: "/services" },
  { key: "categories", href: "/categories" },
  { key: "contact", href: "/contact" },
] as const;

const informationLinks = [
  { label: "aboutTitle", href: "/about" },
  { label: "contactTitle", href: "/contact" },
  { label: "requestQuote", href: "/quote" },
  { label: "faqTitle", href: "/faqs" },
] as const;

const Footer = () => {
  const t = useTranslations("Footer");
  const nav = useTranslations("Navigation");
  const pages = useTranslations("Pages");
  const contact = useTranslations("FooterContact");
  return (
    <div className="bg-light-bg py-10 lg:py-20">
      <Container className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="flex flex-col items-start gap-y-5">
          <Link href="/">
            <Image src={logo} alt="AweGift" width={112} height={40} />
          </Link>
          <p>{t("tagline")}</p>
          <SocialLink />
        </div>
        <div>
          <Title>{t("quickLinks")}</Title>
          <div className="mt-3 flex flex-col gap-y-2">
            {navigationLinks.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="flex items-center gap-x-2 text-gray-700 hover:text-theme-color duration-200 font-medium"
              >
                <GoDotFill size={10} />
                {nav(item.key)}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <Title>{t("help")}</Title>
          <div className="mt-3 flex flex-col gap-y-2">
            {informationLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center gap-x-2 text-gray-700 hover:text-theme-color duration-200 font-medium"
              >
                <GoDotFill size={10} />
                {item.label === "requestQuote"
                  ? nav(item.label)
                  : pages(item.label)}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <Title>{pages("contactTitle")}</Title>
          <div className="mt-3">
            <div>
              <p className="text-sm">{pages("contactIntro")}</p>
              <p className="text-sm text-gray-600">{contact("phoneLabel")}</p>
              <Title>+250 781 990 310</Title>
            </div>
            <div className="mt-3">
              <p className="text-base flex items-center gap-x-3 text-gray-600">
                <BsEnvelopeAt />
                <span>{contact("emailLabel")}: support@aweegift.com</span>
              </p>
              <p className="text-base flex items-center gap-x-3 text-gray-600">
                <GrLocation />
                <span>
                  {contact("addressLabel")}: {contact("address")}
                </span>
              </p>
            </div>
          </div>
        </div>
      </Container>
      <div className="border-t border-gray-200 mt-8 pt-6">
        <Container className="flex flex-col gap-y-4 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-gray-600">© 2026 AweGift. {t("rights")}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
            <Link
              href="/privacy-policy"
              className="text-gray-700 hover:text-theme-color transition-colors duration-200"
            >
              {pages("privacyTitle")}
            </Link>
            <Link
              href="/terms"
              className="text-gray-700 hover:text-theme-color transition-colors duration-200"
            >
              {pages("termsTitle")}
            </Link>
          </div>
        </Container>
      </div>
    </div>
  );
};

export default Footer;
