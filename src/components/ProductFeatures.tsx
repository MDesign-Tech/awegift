"use client";

import {
  FiTruck,
  FiShield,
  FiRefreshCw,
  FiHeadphones,
  FiAward,
  FiCreditCard,
} from "react-icons/fi";
import { useTranslations } from "next-intl";

const ProductFeatures = () => {
  const t = useTranslations("Storefront");
  const details = useTranslations("ProductDetails");
  const features = [
    {
      icon: <FiTruck className="w-8 h-8 text-theme-color" />,
      title: t("freeShipping"),
      description: details("freeDeliveryOnOrders", { amount: "1,000 RWF" }),
      bgColor: "bg-light-bg",
      borderColor: "border-border-color",
    },
    {
      icon: <FiShield className="w-8 h-8 text-green-600" />,
      title: t("securePayment"),
      description: t("securePaymentDescription"),
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
    },
    {
      icon: <FiRefreshCw className="w-8 h-8 text-orange-600" />,
      title: t("easyReturns"),
      description: t("easyReturnsDescription"),
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
    },
    {
      icon: <FiHeadphones className="w-8 h-8 text-purple-600" />,
      title: t("support247"),
      description: t("support247Description"),
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
    },
    {
      icon: <FiAward className="w-8 h-8 text-yellow-600" />,
      title: t("qualityGuarantee"),
      description: t("qualityGuaranteeDescription"),
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
    },
    {
      icon: <FiCreditCard className="w-8 h-8 text-indigo-600" />,
      title: t("flexiblePayment"),
      description: t("flexiblePaymentDescription"),
      bgColor: "bg-indigo-50",
      borderColor: "border-indigo-200",
    },
  ];

  return (
    <div className="py-12 bg-white">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          {t("whyChooseUs")}
        </h3>
        <p className="text-gray-600">
          {t("shoppingExperience")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature, index) => (
          <div
            key={index}
            className={`${feature.bgColor} ${feature.borderColor} border rounded-lg p-6 text-center hover:shadow-lg transition-shadow duration-300`}
          >
            <div className="flex justify-center mb-4">{feature.icon}</div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">
              {feature.title}
            </h4>
            <p className="text-sm text-gray-600">{feature.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductFeatures;
