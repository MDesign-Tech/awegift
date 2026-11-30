"use client";

import { ProductType } from "../../type";
import { FiPackage, FiShield, FiInfo } from "react-icons/fi";
import { useTranslations } from "next-intl";
import {
  getProductMinimumOrderQuantity,
  getProductStockLimit,
} from "@/lib/productLimits";

interface ProductSpecificationsProps {
  product: ProductType;
}

const ProductSpecifications = ({ product }: ProductSpecificationsProps) => {
  const t = useTranslations("Storefront");
  const details = useTranslations("ProductDetails");
  const specifications = [
    {
      icon: <FiPackage className="w-5 h-5 text-theme-color" />,
      label: t("weight"),
      value: `${product?.weight || details("notAvailable")} kg`,
    },
    {
      icon: <FiShield className="w-5 h-5 text-purple-600" />,
      label: t("warranty"),
      value: product?.warrantyInformation || details("standardWarranty"),
    },
    {
      icon: <FiInfo className="w-5 h-5 text-orange-600" />,
      label: t("returnPolicy"),
      value: product?.returnPolicy || details("defaultReturnPolicy"),
    },
  ];

  const additionalSpecs = [
    { label: t("sku"), value: product?.sku || details("notAvailable") },
    {
      label: t("minimumOrder"),
      value:
        product.isUnlimitedMinimumOrderQuantity === true
          ? t("noMinimum")
          : `${getProductMinimumOrderQuantity(product)} ${details("unit")}`,
    },
    {
      label: t("stock"),
      value:
        getProductStockLimit(product) === null
          ? t("unlimited")
          : `${getProductStockLimit(product)} ${t("available")}`,
    },
  ];

  return (
    <div className="py-8 bg-white border-t border-gray-200">
      <h3 className="text-xl font-bold text-gray-900 mb-6">
        {t("productSpecifications")}
      </h3>

      {/* Key Specifications with Icons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {specifications.map((spec, index) => (
          <div
            key={index}
            className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg"
          >
            <div className="flex-shrink-0 mt-1">{spec.icon}</div>
            <div>
              <h4 className="font-semibold text-gray-900">{spec.label}</h4>
              <p className="text-sm text-gray-600 mt-1">{spec.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Additional Specifications Table */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h4 className="font-semibold text-gray-900 mb-4">{t("additionalDetails")}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {additionalSpecs.map((spec, index) => (
            <div
              key={index}
              className="flex flex-wrap overflow-hidden justify-between items-center py-2 border-b border-gray-200 last:border-b-0"
            >
              <span className="font-medium text-gray-700">{spec.label}:</span>
              <span className="text-gray-600">{spec.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Dimensions if available */}
      {product?.dimensions && (
        <div className="mt-6 bg-light-bg rounded-lg p-6">
          <h4 className="font-semibold text-gray-900 mb-4">{t("dimensions")}</h4>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-600">{t("width")}</p>
              <p className="font-semibold text-gray-900">
                {product.dimensions.width}&quot;{" "}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">{t("height")}</p>
              <p className="font-semibold text-gray-900">
                {product.dimensions.height}&quot;
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductSpecifications;
