"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { MdFavoriteBorder } from "react-icons/md";
import { BiShoppingBag } from "react-icons/bi";
import { useSelector } from "react-redux";
import { StateType } from "../../../type";
import { useTranslations } from "next-intl";

const HeaderIcons = ({ showFavorites = true }: { showFavorites?: boolean }) => {
  const { cart, favorite } = useSelector((state: StateType) => state?.aweGift);
  const navigation = useTranslations("Navigation");
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  // Redux Persist can restore localStorage before hydration finishes. Keep the
  // server and first client render identical, then show the restored counts.
  const favoriteCount = hasHydrated ? favorite?.length || 0 : 0;
  const cartCount = hasHydrated ? cart?.length || 0 : 0;

  return (
    <>
      {showFavorites && <Link href={"/favorite"} aria-label={`${navigation("wishlist")} (${favoriteCount})`} className="relative flex h-11 w-11 items-center justify-center text-2xl">
        <MdFavoriteBorder />
        {favoriteCount > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#ed4c07] text-[10px] font-medium text-white">{favoriteCount}</span>}
      </Link>}

      <Link href="/cart" aria-label={`${navigation("cart")} (${cartCount})`} className="relative flex h-11 w-11 items-center justify-center text-2xl">
        <BiShoppingBag />
        {cartCount > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#ed4c07] text-[10px] font-medium text-white">{cartCount}</span>}
      </Link>
    </>
  );
};

export default HeaderIcons;
