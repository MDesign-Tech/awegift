"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { MdFavoriteBorder } from "react-icons/md";
import { BiShoppingBag } from "react-icons/bi";
import { useSelector } from "react-redux";
import { StateType } from "../../../type";

const HeaderIcons = () => {
  const { cart, favorite } = useSelector((state: StateType) => state?.aweGift);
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
      <Link href={"/favorite"} className="text-2xl relative">
        <MdFavoriteBorder />
        <span className="absolute -top-1 -right-1 text-[10px] font-medium w-4 h-4 bg-[#ed4c07] text-white rounded-full flex items-center justify-center">
          {favoriteCount}
        </span>
      </Link>

      <Link href="/cart" className="text-2xl relative">
        <BiShoppingBag />
        <span className="absolute -top-1 -right-1 text-[10px] font-medium w-4 h-4 bg-[#ed4c07] text-white rounded-full flex items-center justify-center">
          {cartCount}
        </span>
      </Link>
    </>
  );
};

export default HeaderIcons;
