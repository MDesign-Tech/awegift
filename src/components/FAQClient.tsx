"use client";

import { useState } from "react";
import Link from "next/link";
import Container from "@/components/Container";
import Title from "@/components/Title";
import {
  FiChevronDown,
  FiChevronRight,
  FiHelpCircle,
  FiSearch,
} from "react-icons/fi";
import { useTranslations } from "next-intl";

export default function FAQClient() {
  const t = useTranslations("FAQ");
  const storefront = useTranslations("Storefront");
  const [openFAQ, setOpenFAQ] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const faqCategories = [
    {
      id: "general",
      title: t("title"),
      icon: "❓",
      faqs: [
        { question: t("whatIsAweGift"), answer: t("whatIsAweGiftAnswer") },
        { question: t("deliveryQuestion"), answer: t("deliveryAnswer") },
        { question: t("paymentQuestion"), answer: t("paymentAnswer") },
        { question: t("returnsQuestion"), answer: t("returnsAnswer") },
      ],
    },
  ];

  const toggleFAQ = (faqId: string) => {
    setOpenFAQ(openFAQ === faqId ? null : faqId);
  };

  const filteredCategories = faqCategories
    .map((category) => ({
      ...category,
      faqs: category.faqs.filter(
        (faq) =>
          faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          faq.answer.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    }))
    .filter((category) => category.faqs.length > 0);

  return (
    <Container className="py-4 md:py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}

        <div className="text-center mb-12">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t("title")}
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {storefront("faqIntro")}
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-md mx-auto relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light-text w-5 h-5" />
            <input
              type="text"
              placeholder={storefront("searchFaqs")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-border-color rounded-lg focus:ring-2 focus:ring-theme-color focus:border-transparent outline-none transition-colors"
            />
          </div>
        </div>

        <div className="space-y-8 max-w-4xl mx-auto">
          {searchTerm ? (
            /* Search Results */
            <div>
              <h2 className="text-2xl font-semibold text-theme-color mb-6">
                {storefront("faqSearchResults", { query: searchTerm })}
              </h2>
              {filteredCategories.length > 0 ? (
                <div className="space-y-8">
                  {filteredCategories.map((category) => (
                    <div key={category.id}>
                      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <span>{category.icon}</span>
                        {category.title}
                      </h3>
                      <div className="space-y-4">
                        {category.faqs.map((faq, index) => {
                          const faqId = `${category.id}-${index}`;
                          const isOpen = openFAQ === faqId;

                          return (
                            <div
                              key={faqId}
                              className="bg-theme-white border border-border-color rounded-lg"
                            >
                              <button
                                onClick={() => toggleFAQ(faqId)}
                                className="w-full text-left p-4 flex items-center justify-between hover:bg-light-bg/50 transition-colors duration-200"
                              >
                                <span className="font-medium text-gray-800 pr-4">
                                  {faq.question}
                                </span>
                                {isOpen ? (
                                  <FiChevronDown className="w-5 h-5 text-theme-color shrink-0" />
                                ) : (
                                  <FiChevronRight className="w-5 h-5 text-theme-color shrink-0" />
                                )}
                              </button>
                              {isOpen && (
                                <div className="px-4 pb-4">
                                  <p className="text-light-text leading-relaxed">
                                    {faq.answer}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FiHelpCircle className="w-16 h-16 text-light-text mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    {storefront("faqNoResults")}
                  </h3>
                  <p className="text-light-text">
                    {storefront("faqTryKeywords")}
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Category FAQs */
            <div className="space-y-4">
              {faqCategories[0].faqs.map((faq, index) => {
                const faqId = `${faqCategories[0].id}-${index}`;
                const isOpen = openFAQ === faqId;

                return (
                  <div
                    key={faqId}
                    className="bg-theme-white border border-border-color rounded-lg"
                  >
                    <button
                      onClick={() => toggleFAQ(faqId)}
                      className="w-full text-left p-4 flex items-center justify-between hover:bg-light-bg/50 transition-colors duration-200"
                    >
                      <span className="font-medium text-gray-800 pr-4">
                        {faq.question}
                      </span>
                      {isOpen ? (
                        <FiChevronDown className="w-5 h-5 text-theme-color shrink-0" />
                      ) : (
                        <FiChevronRight className="w-5 h-5 text-theme-color shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4">
                        <p className="text-light-text leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Contact Section */}
      <div className="mt-16 text-center bg-sky-color/10 rounded-lg p-8">
        <h2 className="text-2xl font-semibold text-theme-color mb-4">
          {storefront("stillHaveQuestions")}
        </h2>
        <p className="text-light-text mb-6">
          {storefront("faqContactIntro")}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/contact"
            className="inline-block bg-theme-color text-theme-white px-6 py-3 rounded-lg hover:bg-theme-color/90 transition-colors duration-200 font-medium"
          >
            {storefront("contactSupport")}
          </Link>
          <a
            href="mailto:support@awegift.com"
            className="inline-block bg-theme-white text-theme-color border-2 border-theme-color px-6 py-3 rounded-lg hover:bg-theme-color hover:text-theme-white transition-colors duration-200 font-medium"
          >
            {storefront("emailUs")}
          </a>
        </div>
      </div>
    </Container>
  );
}
