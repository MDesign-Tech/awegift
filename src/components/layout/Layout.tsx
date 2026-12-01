"use client";
import { persistor } from "@/redux/store";
import { PersistGate } from "redux-persist/integration/react";
import SiteLoadingSkeleton from "@/components/skeletons/SiteLoadingSkeleton";
import { usePathname } from "next/navigation";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const routePath = pathname.replace(/^\/(en|fr|rw)(?=\/|$)/, "") || "/";
  const loadingVariant = routePath.startsWith("/products/")
    ? "product"
    : routePath === "/products"
      ? "products"
      : routePath === "/categories"
        ? "categories"
        : routePath.startsWith("/cart")
          ? "cart"
          : routePath.startsWith("/checkout")
            ? "checkout"
            : routePath.startsWith("/account")
              ? "account"
              : routePath.startsWith("/favorite")
                ? "products"
                : routePath === "/"
                  ? "home"
                  : "content";

  return (
    <PersistGate
      loading={<SiteLoadingSkeleton variant={loadingVariant} />}
      persistor={persistor}
    >
      {children}
    </PersistGate>
  );
};

export default Layout;
