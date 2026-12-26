"use client";

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Session } from "next-auth";
import { MdClose } from "react-icons/md";
import {
  useLanguage,
  type Locale,
} from "@/components/InternationalizationProvider";
import ThemeSelector from "@/components/ThemeSelector";
import { useCurrency } from "@/contexts/CurrencyContext";
import { requestAuthModal } from "@/lib/authModal";

interface MobileMenuPopupProps {
  isOpen: boolean;
  onClose: () => void;
  session: Session | null;
}

export default function MobileMenuPopup({
  isOpen,
  onClose,
  session,
}: MobileMenuPopupProps) {
  const navigation = useTranslations("Navigation");
  const auth = useTranslations("Auth");
  const common = useTranslations("Common");
  const { locale, setLocale } = useLanguage();
  const { selectedCurrency, setCurrency } = useCurrency();
  const pathname = usePathname().replace(/^\/(en|fr|rw)(?=\/|$)/, "") || "/";
  const authenticated = Boolean(session?.user?.email);

  const links = [
    { label: navigation("home"), href: "/" },
    { label: navigation("categories"), href: "/categories" },
    { label: navigation("products"), href: "/products" },
    { label: navigation("requestQuote"), href: "/quote" },
    { label: navigation("contact"), href: "/contact" },
  ];

  const linkClass = (href: string) =>
    `flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors ${pathname === href ? "bg-orange-50 text-theme-color dark:bg-orange-950/40" : "text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"}`;

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      className="relative z-[60] md:hidden"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        aria-hidden="true"
      />
      <div className="fixed inset-0 flex justify-end">
        <DialogPanel className="flex h-[100dvh] w-[min(88vw,380px)] flex-col overflow-y-auto overscroll-contain bg-white pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl dark:bg-gray-950">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4 dark:border-gray-800 dark:bg-gray-950">
            <DialogTitle className="text-lg font-bold text-gray-900 dark:text-white">
              AweGift
            </DialogTitle>
            <button
              type="button"
              onClick={onClose}
              aria-label={common("close")}
              className="flex h-11 w-11 items-center justify-center rounded-full text-2xl text-gray-600 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme-color dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <MdClose aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label={navigation("openMenu")}
            className="space-y-1 px-4 py-4"
          >
            {links.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                aria-current={pathname === href ? "page" : undefined}
                className={linkClass(href)}
              >
                {label}
              </Link>
            ))}
          </nav>

          <section
            className="border-t border-gray-100 px-4 py-4 dark:border-gray-800"
            aria-labelledby="mobile-account-title"
          >
            <h2
              id="mobile-account-title"
              className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              {navigation("account")}
            </h2>
            <div className="space-y-1">
              {authenticated ? (
                <>
                  <Link
                    href="/account"
                    onClick={onClose}
                    aria-current={pathname === "/account" ? "page" : undefined}
                    className={linkClass("/account")}
                  >
                    {navigation("myAccount")}
                  </Link>
                  <Link
                    href="/account/orders"
                    onClick={onClose}
                    aria-current={
                      pathname.startsWith("/account/orders")
                        ? "page"
                        : undefined
                    }
                    className={linkClass("/account/orders")}
                  >
                    {navigation("myOrders")}
                  </Link>
                </>
              ) : (
                <div className="flex gap-2 px-3 py-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      requestAuthModal("signIn");
                    }}
                    className="min-h-11 flex-1 rounded-lg bg-theme-color px-3 text-sm font-semibold text-white"
                  >
                    {auth("signIn")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      requestAuthModal("signUp");
                    }}
                    className="min-h-11 flex-1 rounded-lg border border-gray-200 px-3 text-sm font-semibold text-gray-800 dark:border-gray-700 dark:text-gray-100"
                  >
                    {auth("signUp")}
                  </button>
                </div>
              )}
            </div>
          </section>

          <section
            className="border-t border-gray-100 px-5 py-4 dark:border-gray-800"
            aria-labelledby="mobile-preferences-title"
          >
            <h2
              id="mobile-preferences-title"
              className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              {common("preferences")}
            </h2>
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                <span className="mb-1.5 block">{common("language")}</span>
                <select
                  value={locale}
                  onChange={(event) => setLocale(event.target.value as Locale)}
                  className="min-h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900"
                >
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                  <option value="rw">Ikinyarwanda</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                <span className="mb-1.5 block">{common("currency")}</span>
                <select
                  value={selectedCurrency}
                  onChange={(event) =>
                    setCurrency(event.target.value as "RWF" | "USD")
                  }
                  className="min-h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900"
                >
                  <option value="RWF">RWF · {common("rwandanFranc")}</option>
                  <option value="USD">USD · {common("usDollar")}</option>
                </select>
              </label>
              <ThemeSelector />
            </div>
          </section>

          <section className="mt-auto border-t border-gray-100 px-5 py-4 dark:border-gray-800">
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              {navigation("contact")}
            </h2>
            <a
              href="tel:+250781990310"
              className="block min-h-11 py-2 text-sm text-gray-700 dark:text-gray-200"
            >
              +250 781 990 310
            </a>
            <a
              href="mailto:support@aweegift.com"
              className="block min-h-11 py-2 text-sm text-gray-700 dark:text-gray-200"
            >
              support@aweegift.com
            </a>
          </section>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
