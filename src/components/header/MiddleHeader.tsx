"use client";

import Container from "../Container";
import { LiaUser } from "react-icons/lia";
import { RiMenu3Fill } from "react-icons/ri";
import Link from "next/link";
import SearchInput from "./SearchInput";
import HeaderIcons from "./HeaderIcons";
import Logo from "../Logo";
import UserProfileDropdown from "./UserProfileDropdown";
import { Session } from "next-auth";
import { useState } from "react";
import MobileMenuPopup from "./MobileMenuPopup";
import {useTranslations} from "next-intl";
import { requestAuthModal } from "@/lib/authModal";

const MiddleHeader = ({ session }: { session: Session | null }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const t = useTranslations('Auth');
  const navigation = useTranslations('Navigation');

  // If session exists but user data is missing or invalid, treat as unauthenticated
  const isAuthenticated = session?.user && session.user.email ? true : false;

  return (
    <div className="border-b border-b-gray-400 relative z-50">
      {/* Mobile Layout */}
      <div className="md:hidden">
        <Container className="flex min-h-16 items-center justify-between gap-1 py-2">
          <Logo />
          <div className="flex shrink-0 items-center gap-0 sm:gap-1">
            <SearchInput />
            {isAuthenticated ? (
              <Link href="/account" aria-label={navigation('myAccount')} className="flex h-11 w-11 items-center justify-center rounded-lg text-2xl text-gray-700 hover:text-theme-color dark:text-gray-200">
                <LiaUser />
              </Link>
            ) : (
              <button type="button" aria-label={t('signIn')} onClick={() => requestAuthModal("signIn")} className="flex h-11 w-11 items-center justify-center rounded-lg text-2xl text-gray-700 hover:text-theme-color dark:text-gray-200">
                <LiaUser />
              </button>
            )}
            <HeaderIcons showFavorites={false} />
            <button type="button" aria-label={navigation('openMenu')} aria-expanded={isMobileMenuOpen} onClick={() => setIsMobileMenuOpen(true)} className="flex h-11 w-11 items-center justify-center rounded-lg text-2xl text-gray-700 hover:text-theme-color dark:text-gray-200">
              <RiMenu3Fill aria-hidden="true" />
            </button>
          </div>
        </Container>
      </div>

      {/* Desktop Layout */}
      <div className="hidden md:block">
        <Container className="py-5 flex items-center justify-between gap-4 md:gap-6 lg:gap-20">
          <Logo />
          {/* Removed central SearchInput */}

          <div className="flex justify-end md:absolute md:left-1/2 md:-translate-x-1/2 md:justify-center w-full md:w-auto">
            <SearchInput />
          </div>

          <div className="flex items-center gap-5">
            {/* User */}
            {isAuthenticated && session?.user ? (
              <UserProfileDropdown user={session.user} />
            ) : (
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="border-2 border-gray-700 p-1.5 rounded-full text-xl">
                  <LiaUser />
                </div>
                <div className="flex flex-col leading-tight">
                  <Link
                    href="/auth/signin"
                    onClick={(event) => {
                      event.preventDefault();
                      requestAuthModal("signIn");
                    }}
                  >
                    <p className="text-xs hover:text-sky-color ease-in-out duration-300 cursor-pointer">
                      {t('welcome')}
                    </p>
                  </Link>

                  <div className="text-sm flex items-center">
                    <Link
                      href={"/auth/signin"}
                      onClick={(event) => {
                        event.preventDefault();
                        requestAuthModal("signIn");
                      }}
                      className="hover:text-sky-color ease-in-out duration-300 cursor-pointer"
                    >
                      {t('signIn')}
                    </Link>
                    <span className="px-1 text-gray-400">/</span>
                    <Link
                      href="/auth/register"
                      onClick={(event) => {
                        event.preventDefault();
                        requestAuthModal("signUp");
                      }}
                      className="hover:text-sky-color ease-in-out duration-300 cursor-pointer"
                    >
                      {t('signUp')}
                    </Link>
                  </div>
                </div>
              </div>
            )}
            {/* Cart & Favorite Icons */}
            <HeaderIcons />
          </div>
        </Container>
      </div>

      {/* Mobile Menu Popup */}
      <MobileMenuPopup
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        session={session}
      />
    </div>
  );
};

export default MiddleHeader;
