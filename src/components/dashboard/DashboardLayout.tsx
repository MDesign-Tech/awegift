"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  FiActivity,
  FiBell,
  FiBox,
  FiChevronDown,
  FiChevronRight,
  FiGrid,
  FiHelpCircle,
  FiLayers,
  FiLogOut,
  FiMail,
  FiMenu,
  FiPieChart,
  FiSearch,
  FiSettings,
  FiShoppingBag,
  FiUsers,
  FiCreditCard,
  FiX,
  FiExternalLink,
} from "react-icons/fi";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { UserData } from "../../../type";
import ThemeSelector from "@/components/ThemeSelector";

interface DashboardLayoutProps {
  children: React.ReactNode;
}
type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};
const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "MAIN",
    items: [
      { label: "Overview", href: "/dashboard", icon: FiGrid },
      { label: "Orders", href: "/dashboard/orders", icon: FiShoppingBag },
      { label: "Payments", href: "/dashboard/payments", icon: FiCreditCard },
      {
        label: "Products & inventory",
        href: "/dashboard/products",
        icon: FiBox,
      },
      { label: "Categories", href: "/dashboard/categories", icon: FiLayers },
    ],
  },
  {
    label: "CUSTOMERS",
    items: [
      { label: "Customers", href: "/dashboard/users", icon: FiUsers },
      {
        label: "Contact messages",
        href: "/dashboard/contact-messages",
        icon: FiMail,
      },
    ],
  },
  {
    label: "MARKETING",
    items: [{ label: "Quotes", href: "/dashboard/quotes", icon: FiActivity }],
  },
];
const pageInfo: Record<string, { title: string; description: string }> = {
  "/dashboard": {
    title: "Store overview",
    description: "A real-time snapshot of your AweGift business.",
  },
  "/dashboard/orders": {
    title: "Orders",
    description: "Review, process, and fulfill customer orders.",
  },
  "/dashboard/payments": {
    title: "Payments",
    description: "Track provider-confirmed customer transactions.",
  },
  "/dashboard/products": {
    title: "Products & inventory",
    description: "Manage your catalog and stock levels.",
  },
  "/dashboard/categories": {
    title: "Categories",
    description: "Organize the products in your store.",
  },
  "/dashboard/users": {
    title: "Customers",
    description: "Manage customer accounts and activity.",
  },
  "/dashboard/contact-messages": {
    title: "Contact messages",
    description: "Read customer messages and respond to inquiries.",
  },
  "/dashboard/quotes": {
    title: "Quotes",
    description: "Manage customer quotation requests.",
  },
  "/dashboard/analytics": {
    title: "Analytics",
    description: "Explore sales, customer, and product performance.",
  },
  "/dashboard/notifications": {
    title: "Notifications",
    description: "Review business and customer activity alerts.",
  },
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname() || "/dashboard";
  const { user } = useCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const searchRef = useRef<HTMLInputElement>(null);
  const mobileDialogRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const trigger = mobileTriggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = mobileDialogRef.current;
    const focusable = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])',
        ) || [],
      ).filter((element) => element.offsetParent !== null);
    focusable()[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) {
        event.preventDefault();
        dialog?.focus();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !dialog?.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !dialog?.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (trigger?.isConnected) trigger.focus();
      else previousFocus?.focus();
    };
  }, [mobileOpen]);
  const titleKey =
    Object.keys(pageInfo)
      .sort((a, b) => b.length - a.length)
      .find((path) =>
        path === "/dashboard"
          ? pathname === path
          : pathname === path || pathname.startsWith(path + "/"),
      ) || "/dashboard";
  const info = pageInfo[titleKey];
  const navItems = useMemo(() => groups.flatMap((group) => group.items), []);
  const suggestions = useMemo(
    () =>
      search.trim()
        ? navItems
            .filter((item) =>
              item.label.toLowerCase().includes(search.trim().toLowerCase()),
            )
            .slice(0, 5)
        : [],
    [search, navItems],
  );
  const sidebar = (
    <aside className="flex h-full flex-col bg-white px-4 pb-4 pt-5 [container-type:inline-size]">
      <Link
        href="/dashboard"
        onClick={() => setMobileOpen(false)}
        className="mb-7 flex items-center gap-3 px-2"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-theme-color text-lg font-extrabold text-white shadow-sm">
          A
        </span>
        <span>
          <span className="block text-xl font-semibold tracking-tight text-gray-900">
            AweGift
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-[.2em] text-gray-400">
            Commerce
          </span>
        </span>
        <FiChevronRight className="ml-auto text-gray-400" />
      </Link>
      <nav
        className="flex-1 space-y-6 overflow-y-auto"
        aria-label="Admin navigation"
      >
        {groups.map((group) => (
          <div key={group.label}>
            <button
              type="button"
              aria-expanded={!collapsed[group.label]}
              onClick={() =>
                setCollapsed((value) => ({
                  ...value,
                  [group.label]: !value[group.label],
                }))
              }
              className="mb-2 flex w-full items-center justify-between px-3 text-left text-[10px] font-bold tracking-[.18em] text-gray-400 hover:text-gray-600"
            >
              {group.label}
              <FiChevronRight
                className={
                  "h-3 w-3 transition-transform " +
                  (collapsed[group.label] ? "" : "rotate-90")
                }
              />
            </button>
            {!collapsed[group.label] && (
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname === item.href ||
                        pathname.startsWith(item.href + "/");
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={
                        "group relative flex min-h-10 items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors " +
                        (active
                          ? "bg-orange-50 text-theme-color"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900")
                      }
                    >
                      <span
                        className={
                          "absolute inset-y-2 left-0 w-[3px] rounded-r-full " +
                          (active ? "bg-theme-color" : "bg-transparent")
                        }
                      />
                      <Icon
                        className={
                          "h-[17px] w-[17px] " +
                          (active
                            ? "text-theme-color"
                            : "text-gray-400 group-hover:text-gray-600")
                        }
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>
      {/* <div className="mt-5 rounded-2xl border border-orange-100 bg-orange-50/70 p-3"><p className="text-xs font-semibold text-gray-800">Need a hand?</p><p className="mt-1 text-[11px] leading-4 text-gray-500">Reach out to the AweGift support team.</p><a href="mailto:support@aweegift.com" className="mt-2 inline-flex text-xs font-semibold text-theme-color hover:underline">Contact support</a></div> */}
      {/* <Link href="/" onClick={()=>setMobileOpen(false)} className="mb-2 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-theme-color px-3 text-xs font-semibold text-white shadow-sm transition hover:brightness-95"><FiExternalLink className="h-4 w-4"/>Visit Shopping Portal</Link> */}
      <DashboardProfileMenu
        user={user}
        onLogout={() => signOut({ callbackUrl: "/auth/signin" })}
      />
    </aside>
  );
  return (
    <div className="admin-portal min-h-screen bg-[#eaf5f2] p-0 sm:p-3 lg:p-4">
      <a
        href="#dashboard-main"
        className="fixed left-4 top-[-100px] z-[100] rounded-md bg-white px-4 py-2 font-semibold text-gray-900 shadow focus:top-4"
      >
        Skip to main content
      </a>
      <div className="fixed inset-y-0 left-0 z-30 hidden w-[258px] border-r border-gray-200/80 bg-white shadow-sm lg:block">
        {sidebar}
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-gray-950/40"
          />
          <div
            id="admin-mobile-navigation"
            ref={mobileDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            tabIndex={-1}
            className="relative h-full w-[min(84vw,300px)] overflow-y-auto bg-white shadow-xl"
          >
            {sidebar}
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-5 rounded-lg border bg-white p-2 lg:hidden"
            >
              <FiX />
            </button>
          </div>
        </div>
      )}
      <main
        id="dashboard-main"
        tabIndex={-1}
        className="min-h-[calc(100vh-24px)] bg-white shadow-[0_18px_60px_rgba(22,54,49,.08)] sm:rounded-[22px] lg:ml-[258px] lg:min-h-[calc(100vh-32px)]"
      >
        <header className="sticky top-0 z-20 flex min-h-[70px] items-center gap-3 border-b border-gray-100 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            ref={mobileTriggerRef}
            type="button"
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-gray-200 p-2 text-gray-600 lg:hidden"
          >
            <FiMenu />
          </button>
          <div className="hidden min-w-0 flex-1 items-center gap-2 text-xs text-gray-400 sm:flex">
            <Link href="/dashboard" className="hover:text-gray-700">
              Dashboards
            </Link>
            <span>/</span>
            <span className="truncate font-medium text-gray-700">
              {info.title}
            </span>
          </div>
          <div
            className="relative ml-auto w-full max-w-[340px] sm:ml-0"
            onBlur={(event) => {
              if (
                !(event.relatedTarget instanceof Node) ||
                !event.currentTarget.contains(event.relatedTarget)
              )
                setSearchOpen(false);
            }}
          >
            <label className="sr-only" htmlFor="dashboard-search">
              Jump to a dashboard section
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50/70 px-3">
              <FiSearch className="h-4 w-4 shrink-0 text-gray-400" />
              <input
                ref={searchRef}
                id="dashboard-search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setSearch("");
                    setSearchOpen(false);
                  }
                  if (e.key === "Enter" && suggestions[0]) {
                    window.location.href = suggestions[0].href;
                  }
                }}
                placeholder="Jump to a section…"
                className="h-10 min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-gray-400"
              />
              <kbd className="hidden rounded border bg-white px-1.5 py-0.5 text-[10px] text-gray-400 md:inline">
                ⌘ K
              </kbd>
            </div>
            {searchOpen && suggestions.length > 0 && (
              <ul
                aria-label="Dashboard section suggestions"
                aria-live="polite"
                className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white p-1 shadow-xl"
              >
                {suggestions.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setSearch("")}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-gray-700 hover:bg-orange-50 hover:text-theme-color"
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link
            href="/dashboard/notifications"
            aria-label="Notifications"
            className="relative ml-1 rounded-xl border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50"
          >
            <FiBell className="h-4 w-4" />
          </Link>
          <div className="hidden h-8 w-px bg-gray-200 md:block" />
          <div className="hidden min-w-0 md:block">
            <p className="max-w-32 truncate text-xs font-semibold text-gray-800">
              {user?.name || "Administrator"}
            </p>
            <p className="text-[10px] text-gray-400">Admin</p>
          </div>
        </header>
        <div className="px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
          <div className="mb-6">
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-gray-900 sm:text-[28px]">
              {info.title}
            </h1>
            <p className="mt-1 text-sm text-gray-500">{info.description}</p>
          </div>
          <div className="min-h-[400px]">{children}</div>
        </div>
      </main>
    </div>
  );
}

function DashboardProfileMenu({
  user,
  onLogout,
}: {
  user: UserData | null;
  onLogout: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const name = user?.name || "Administrator";
  const email = user?.email || "Admin account";

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      )
        setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);
  const avatar = (size: string) => (
    <span
      className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 font-semibold text-gray-700`}
    >
      {user?.image ? (
        <img src={user.image} alt="" className="h-full w-full object-cover" />
      ) : (
        name.slice(0, 1).toUpperCase()
      )}
    </span>
  );

  return (
    <div
      ref={containerRef}
      className="relative mt-4 border-t border-gray-100 pt-4"
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Account menu for ${name}`}
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((value) => !value)}
        className={`admin-profile-trigger flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left transition-colors active:scale-[.99] ${isOpen ? "bg-gray-50" : "hover:bg-gray-50"}`}
      >
        {avatar("h-9 w-9")}
        <span className="admin-profile-text min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold text-gray-900">
            {name}
          </span>
        </span>
        <FiChevronDown
          aria-hidden="true"
          className={`admin-profile-chevron h-4 w-4 shrink-0 text-gray-500 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {isOpen && (
        <div
          id={menuId}
          className="admin-profile-menu-enter absolute bottom-full left-0 z-[60] mb-3 w-[min(18rem,calc(100vw-2rem))] max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-2 shadow-[0_16px_44px_rgba(16,24,40,.18)]"
        >
          <div className="flex items-center gap-3 border-b border-gray-100 px-3 py-3">
            {avatar("h-12 w-12 text-base")}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">
                {name}
              </p>
              <p className="break-all text-xs text-gray-500">{email}</p>
            </div>
          </div>
          <div className="mx-2 my-2 border-b border-gray-100 px-1 pb-3">
            <ThemeSelector />
          </div>
          <nav aria-label="Account options" className="pt-2">
            <ul className="space-y-1">
              <li>
                <button
                  type="button"
                  disabled
                  aria-describedby={`${menuId}-switch-unavailable`}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm text-gray-500 opacity-60"
                >
                  <FiUsers aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1">Switch account</span>
                  <span className="text-[10px] font-medium">Unavailable</span>
                </button>
                <span id={`${menuId}-switch-unavailable`} className="sr-only">
                  Account switching is not supported.
                </span>
              </li>
              <li>
                <Link
                  href="/account/settings"
                  onClick={closeMenu}
                  className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900"
                >
                  <FiSettings
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-gray-500"
                  />
                  Settings
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  onClick={closeMenu}
                  className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900"
                >
                  <FiHelpCircle
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-gray-500"
                  />
                  Help &amp; feedback
                </Link>
              </li>
            </ul>
          </nav>
          <div className="mt-2 border-t border-gray-100 pt-2">
            <button
              type="button"
              onClick={() => {
                closeMenu();
                onLogout();
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
            >
              <FiLogOut aria-hidden="true" className="h-4 w-4 shrink-0" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
