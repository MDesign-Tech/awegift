"use client";

import {
  addToCart,
  decreaseQuantity,
  increaseQuantity,
  setQuantity,
} from "@/redux/aweGiftSlice";
import { useDispatch, useSelector } from "react-redux";
import { ProductType, StateType } from "../../type";
import toast from "react-hot-toast";
import Link from "next/link";
import { FaPlus, FaCheck } from "react-icons/fa6";
import { FaMinus, FaShoppingCart } from "react-icons/fa";
import { useEffect, useState } from "react";
import { twMerge } from "tailwind-merge";
import {
  getProductMinimumOrderQuantity,
  getProductMaximumOrderQuantity,
  isProductAvailable,
  isValidProductQuantity,
} from "@/lib/productLimits";
import { getProductUnitPrice } from "@/lib/productPricing";
import { useTranslations } from "next-intl";

interface PropsType {
  product?: ProductType;
  className?: string;
  variant?: "default" | "primary" | "outline" | "minimal";
  size?: "sm" | "md" | "lg";
  showQuantity?: boolean;
}

const AddToCartButton = ({
  product,
  className,
  variant = "default",
  size = "md",
  showQuantity = true,
}: PropsType) => {
  const dispatch = useDispatch();
  const storefront = useTranslations("Storefront");
  const common = useTranslations("Common");
  const { cart } = useSelector((state: StateType) => state?.aweGift);
  const [existingProduct, setExistingProduct] = useState<ProductType | null>(
    null
  );
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [quantityDraft, setQuantityDraft] = useState("");

  useEffect(() => {
    const availableProduct = cart?.find((item) => item?.id === product?.id && item.selectedVariationId === product?.selectedVariationId);
    if (availableProduct) {
      setExistingProduct(availableProduct);
    } else {
      setExistingProduct(null);
    }
  }, [cart, product]);

  useEffect(() => {
    setQuantityDraft(String(existingProduct?.quantity ?? ""));
  }, [existingProduct?.quantity]);

  const handleAddToCart = async () => {
    if (product?.variations?.length && !product.selectedVariationId) {
      toast.error(storefront("chooseOptionFirst"));
      return;
    }
    if (product?.pricingType === "range" || product?.pricingType === "request") {
      toast.error(storefront("quotationOnly"));
      return;
    }
    const sellingPrice = product ? getProductUnitPrice(product) : null;
    if (product && sellingPrice !== null && isProductAvailable(product)) {
      const currentQuantity = existingProduct?.quantity || 0;
      const nextQuantity = existingProduct
        ? currentQuantity + 1
        : getProductMinimumOrderQuantity(product);
      if (!isValidProductQuantity(product, nextQuantity)) {
        toast.error(storefront("quantityUnavailable"));
        return;
      }
      setIsAdding(true);
      dispatch(addToCart({ ...product, price: sellingPrice }));

      // Simulate async operation
      setTimeout(() => {
        setIsAdding(false);
        setJustAdded(true);
        toast.success(storefront("addedToCart", {
          product: `${product?.title?.substring(0, 15) || ""}...`,
        }), {
          duration: 2000,
          style: {
            background: "#10B981",
            color: "white",
          },
        });

        // Reset the "just added" state
        setTimeout(() => setJustAdded(false), 2000);
      }, 300);
    } else {
      toast.error(storefront("outOfStock"), {
        style: {
          background: "#EF4444",
          color: "white",
        },
      });
    }
  };

  const handleIncrease = () => {
    const nextQuantity = (existingProduct?.quantity || 0) + 1;
    if (
      !product ||
      nextQuantity > maximumQuantity
    ) {
      toast.error(storefront("maximumQuantityReached"));
      return;
    }
    dispatch(increaseQuantity({ id: product.id, variationId: product.selectedVariationId }));
    toast.success(storefront("quantityIncreased"), {
      duration: 1500,
      style: {
        background: "#10B981",
        color: "white",
      },
    });
  };

  const handleDecrease = () => {
    if (
      product &&
      isValidProductQuantity(product, (existingProduct?.quantity || 0) - 1)
    ) {
      dispatch(decreaseQuantity({ id: product.id, variationId: product.selectedVariationId }));
      toast.success(storefront("quantityDecreased"), {
        duration: 1500,
        style: {
          background: "#F59E0B",
          color: "white",
        },
      });
    } else {
      toast.error(storefront("minimumQuantity", {
        quantity: getProductMinimumOrderQuantity(product || {}),
      }), {
        style: {
          background: "#EF4444",
          color: "white",
        },
      });
    }
  };

  const handleQuantityChange = (value: string) => {
    if (/^\d*$/.test(value)) {
      setQuantityDraft(value);
    }
  };

  const commitQuantity = () => {
    const quantity = Number(quantityDraft);
    if (quantityDraft && isValidProductQuantity(existingProduct || {}, quantity)) {
      dispatch(setQuantity({ id: existingProduct!.id, variationId: existingProduct!.selectedVariationId, quantity }));
    } else {
      setQuantityDraft(String(existingProduct?.quantity ?? 1));
      if (quantityDraft) {
        const maximum = getProductMaximumOrderQuantity(existingProduct || {});
        toast.error(
          storefront("quantityRange", {
            minimum: getProductMinimumOrderQuantity(existingProduct || {}),
            maximum,
          })
        );
      }
    }
  };

  // Base styles for different variants
  const getVariantStyles = () => {
    switch (variant) {
      case "primary":
        return "bg-theme-color hover:bg-accent-color text-white border-theme-color hover:border-accent-color";
      case "outline":
        return "bg-transparent border-2 border-theme-color text-theme-color hover:bg-theme-color hover:text-white";
      case "minimal":
        return "bg-gray-100 hover:bg-gray-200 text-gray-800 border-gray-300";
      default:
        return "bg-transparent border border-theme-color text-theme-color hover:bg-theme-color hover:text-white";
    }
  };

  // Size styles
  const getSizeStyles = () => {
    switch (size) {
      case "sm":
        return "px-3 py-1.5 text-sm";
      case "lg":
        return "px-6 py-3 text-lg";
      default:
        return "px-4 py-2 text-base";
    }
  };

  // Check if product is out of stock
  const isOutOfStock = !product || !isProductAvailable(product);
  const quotationOnly = product?.pricingType === "range" || product?.pricingType === "request";
  const maximumQuantity = getProductMaximumOrderQuantity(product || {});

  if (product?.variations?.length && !product.selectedVariationId) {
    return <Link href={`/products/${encodeURIComponent(product.id)}`} className={twMerge("flex items-center justify-center rounded-lg border-2 border-theme-color px-4 py-2 font-medium text-theme-color", getSizeStyles(), className)}>{storefront("chooseOptions")}</Link>;
  }

  return (
    <>
      {quotationOnly ? (
        <Link
          href={`/quote?productId=${encodeURIComponent(product!.id)}`}
          className={twMerge(
            "relative flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-300 border-2 border-theme-color text-theme-color hover:bg-theme-color hover:text-white",
            getSizeStyles(),
            className,
          )}
        >
          <span>{storefront("requestQuote")}</span>
        </Link>
      ) : existingProduct && showQuantity ? (
        <div className="flex items-center justify-center gap-2 bg-white rounded-lg border border-gray-200 p-1 shadow-sm">
          <button
            disabled={
              existingProduct?.quantity! <=
              getProductMinimumOrderQuantity(existingProduct)
            }
            onClick={handleDecrease}
            className="flex items-center justify-center w-8 h-8 bg-gray-100 hover:bg-red-100 text-gray-600 hover:text-red-600 rounded-md border transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-100 disabled:hover:text-gray-600"
          >
            <FaMinus className="w-3 h-3" />
          </button>

          <div className="flex flex-col items-center min-w-[40px]">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              aria-label={storefront("quantityOf", { product: product?.title || "" })}
              value={quantityDraft}
              onChange={(event) => handleQuantityChange(event.target.value)}
              onBlur={commitQuantity}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
              }}
              className="w-10 rounded bg-transparent text-center text-sm font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-theme-color"
            />
            <span className="text-xs text-gray-500">{storefront("inCart")}</span>
          </div>

          <button
            onClick={handleIncrease}
            disabled={
              existingProduct?.quantity! >= maximumQuantity
            }
            className="flex items-center justify-center w-8 h-8 bg-gray-100 hover:bg-green-100 text-gray-600 hover:text-green-600 rounded-md border transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaPlus className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAdding}
          className={twMerge(
            "relative flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none overflow-hidden",
            getVariantStyles(),
            getSizeStyles(),
            isOutOfStock &&
              "bg-gray-300 border-gray-300 text-gray-500 hover:bg-gray-300 hover:text-gray-500",
            justAdded &&
              "bg-green-500 border-green-500 text-white hover:bg-green-500 animate-pulse",
            isAdding && "cursor-not-allowed",
            className
          )}
        >
          {isAdding ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>{storefront("adding")}</span>
            </>
          ) : justAdded ? (
            <>
              <FaCheck className="w-4 h-4" />
              <span>{storefront("added")}</span>
            </>
          ) : isOutOfStock ? (
            <span>{storefront("outOfStock")}</span>
          ) : (
            <>
              <FaShoppingCart className="w-4 h-4" />
              <span>{common("addToCart")}</span>
            </>
          )}

          {/* Ripple effect */}
          {!isOutOfStock && (
            <div className="absolute inset-0 rounded-lg overflow-hidden">
              <div className="absolute inset-0 bg-white opacity-0 group-active:opacity-20 transition-opacity duration-150"></div>
            </div>
          )}
        </button>
      )}
    </>
  );
};

export default AddToCartButton;
