"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import Title from "../Title";
import Button from "../ui/Button";
import PriceFormat from "../PriceFormat";
import OrderAddressSelector from "./OrderAddressSelector";
import { ProductType, Address, OrderData } from "../../../type";
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from "@/lib/orderStatus";
import { hasPermission, UserRole } from "@/lib/rbac/roles";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FiAlertCircle, FiLoader } from "react-icons/fi";
import { FaSignInAlt } from "react-icons/fa";
import { resetCart } from "@/redux/aweGiftSlice";
import toast from "react-hot-toast";
import { useAuthModal } from "@/components/auth/AuthModalProvider";
import { useTranslations } from "next-intl";

interface Props {
  cart: ProductType[];
}

const CartSummary = ({ cart }: Props) => {
  const [totalAmt, setTotalAmt] = useState(0);
  // const [discountAmt, setDiscountAmt] = useState(0);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [placing, setPlacing] = useState(false);
  const [addressLoading, setAddressLoading] = useState(true);
  const orderAttempt = useRef<{ fingerprint: string; id: string } | null>(null);

  const { data: session } = useSession();
  const router = useRouter();
  const dispatch = useDispatch();
  const { openAuthModal } = useAuthModal();
  const storefront = useTranslations("Storefront");
  const cartTranslations = useTranslations("Cart");

  const userRole = session?.user?.role as UserRole;
  const canPlaceOrder = hasPermission(userRole, "canCreateOrders");

  useEffect(() => {
    let amt = 0;
    cart?.map((item) => {
      amt += Number(item?.price ?? 0) * item?.quantity!;
    });

    setTotalAmt(amt);
    // setDiscountAmt(discount);
  }, [cart]);

  const handleCheckout = async () => {
    if (!session?.user) {
      openAuthModal("signIn", "/cart");
      return;
    }

    if (!canPlaceOrder) {
      toast.error(storefront("noOrderPermission"));
      return;
    }

    if (!selectedAddress) {
      toast.error(storefront("selectAddress"));
      return;
    }

    try {
      setPlacing(true);

      const finalTotal = totalAmt;
      const fingerprint = JSON.stringify({
        userId: session.user.id,
        address: selectedAddress.address,
        items: cart.map((item) => ({
          productId: item.id,
          selectedVariationId: item.selectedVariationId,
          quantity: item.quantity,
        })),
      });
      const storageKey = `awegift:pending-order:${session.user.id}`;
      let existingAttempt = orderAttempt.current;
      if (!existingAttempt || existingAttempt.fingerprint !== fingerprint) {
        try {
          const storedAttempt = sessionStorage.getItem(storageKey);
          if (storedAttempt) {
            const parsedAttempt = JSON.parse(storedAttempt);
            if (
              parsedAttempt.fingerprint === fingerprint &&
              typeof parsedAttempt.id === "string" &&
              parsedAttempt.id.startsWith("ORD-")
            ) {
              existingAttempt = parsedAttempt;
            } else {
              existingAttempt = null;
            }
          }
        } catch {
          existingAttempt = null;
        }
      }
      const orderId =
        existingAttempt?.fingerprint === fingerprint
          ? existingAttempt.id
          : `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      orderAttempt.current = { fingerprint, id: orderId };
      try {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({ fingerprint, id: orderId })
        );
      } catch {
        // The in-memory key still protects retries during the current page view.
      }

      // Prepare order data matching OrderData interface
      const orderData: OrderData = {
        id: orderId,
        userId: "", // Will be set by API
        customerName: session?.user?.name || "",
        customerEmail: session?.user?.email || "",
        status: ORDER_STATUSES.PENDING,
        items: cart.map((item: ProductType) => ({
          productId: item.id,
          title: item.title,
          price: Number(item.price ?? 0),
          quantity: item.quantity!,
          thumbnail: item.thumbnail || item.images?.[0] || "",
          sku: item.sku || "",
          selectedVariationId: item.selectedVariationId,
          selectedVariationName: item.selectedVariationName,
        })),
        totalAmount: finalTotal,
        orderAddress: selectedAddress!,
        paymentMethod: PAYMENT_METHODS.PAWAPAY,
        paymentStatus: PAYMENT_STATUSES.PENDING,
        statusHistory: [
          {
            status: ORDER_STATUSES.PENDING,
            changedBy: session?.user?.email || "",
            changedByRole: userRole,
            timestamp: new Date().toISOString(),
            notes: "Order placed from cart",
          },
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Place order
      const response = await fetch("/api/orders/place", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const result = await response.json();
        orderAttempt.current = null;
        try {
          sessionStorage.removeItem(storageKey);
        } catch {
          // The order was placed; storage cleanup is best-effort.
        }

        // Navigate to checkout page with order ID for payment method selection
        router.push(`/checkout?orderId=${result.id}`);

        // Clear cart after successful order placement
        dispatch(resetCart());

      } else {
        throw new Error("Failed to place order");
      }
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error(storefront("orderFailed"));
    } finally {
      setPlacing(false);
    }
  };

  const isCheckoutDisabled = session?.user && (!canPlaceOrder || (!addressLoading && !selectedAddress) || placing);

  return (
    <section className="rounded-lg bg-gray-100 px-4 py-6 sm:p-10 lg:col-span-5 mt-16 lg:mt-0 overflow-hidden">
      <Title>{storefront("cartSummary")}</Title>

      {/* Show different content based on authentication status */}
      {session?.user ? (
        <>
          {/* Order Address Selector */}
          <OrderAddressSelector
            selectedAddress={selectedAddress}
            onAddressSelect={setSelectedAddress}
            onLoadingChange={setAddressLoading}
          />

          {/* address Required Warning */}
          {!addressLoading && !selectedAddress && (
            <div className="mb-6 p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center text-orange-800">
                <FiAlertCircle className="text-orange-600 text-lg mr-2" />
                <span className="text-sm font-medium">
                  {storefront("selectAddressToContinue")}
                </span>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Login Required Message */
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start">
            <FaSignInAlt className="text-blue-600 text-lg mr-3 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-blue-800 font-medium mb-2">
                {storefront("loginRequired")}
              </h3>
              <p className="text-blue-700 text-sm mb-3">
                {storefront("loginToPlaceOrder")}
              </p>
              <Button
                size="sm"
                onClick={() => openAuthModal("signIn", "/cart")}
                className="gap-2 active:scale-95 active:bg-accent-color"
              >
                <FaSignInAlt className="w-3 h-3" />
                {storefront("signInToContinue")}
              </Button>
            </div>
          </div>
        </div>
      )}


      <div className="mt-5 flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <Title className="text-lg font-medium">{cartTranslations("subtotal")}</Title>
          <PriceFormat amount={totalAmt} />
        </div>
        {/* <div className="flex items-center justify-between">
          <Title className="text-lg font-medium">Discount</Title>
          <PriceFormat amount={discountAmt} />
        </div> */}
        <div className="border-t border-gray-300 pt-3 flex items-center justify-between flex-wrap gap-2">
          <Title className="text-lg font-bold">{cartTranslations("total")}</Title>
          <PriceFormat
            amount={totalAmt}
            className="text-lg font-bold text-theme-color"
          />
        </div>
        <Button
          onClick={handleCheckout}
          className={`mt-4 ${isCheckoutDisabled ? "opacity-50 cursor-not-allowed" : ""
            }`}
          disabled={isCheckoutDisabled}
        >
          {!session?.user ? (
            storefront("signInToPlaceOrder")
          ) : !canPlaceOrder ? (
            storefront("noOrderPermission")
          ) : placing ? (
            <>
              <FiLoader className="animate-spin mr-2" />
              {storefront("placingOrder")}
            </>
          ) : (!addressLoading && !selectedAddress) ? (
            storefront("selectAddressToPlaceOrder")
          ) : (
            storefront("placeOrder")
          )}
        </Button>
      </div>
    </section>
  );
};

export default CartSummary;
