import { Skeleton } from "@/components/ui/skeleton";

type SiteLoadingVariant =
  | "home"
  | "content"
  | "form"
  | "products"
  | "categories"
  | "product"
  | "cart"
  | "checkout"
  | "account"
  | "dashboard";

function ProductCards({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <div className="space-y-3 pt-4">
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FormFields({ count = 4 }: { count?: number }) {
  return <div className="space-y-5">{Array.from({ length: count }, (_, index) => <div key={index} className="space-y-2"><Skeleton className="h-4 w-1/4" /><Skeleton className="h-11 w-full rounded-lg" /></div>)}</div>;
}

function ContentBody() {
  return <div className="space-y-4"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-11/12" /><Skeleton className="h-5 w-4/5" /><Skeleton className="mt-8 h-56 w-full rounded-xl" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-3/4" /></div>;
}

export default function SiteLoadingSkeleton({ variant = "content" }: { variant?: SiteLoadingVariant }) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-busy="true" aria-live="polite">
      <span className="sr-only" role="status">Loading page content</span>
      <div aria-hidden="true" className="space-y-8">
        {variant === "home" && <>
          <Skeleton className="h-56 w-full rounded-2xl sm:h-80 lg:h-[28rem]" />
          <div className="space-y-4"><Skeleton className="h-8 w-1/3" /><ProductCards count={4} /></div>
          <div className="space-y-4"><Skeleton className="h-8 w-1/4" /><div className="flex flex-wrap justify-center gap-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-[3/4] w-[calc(50%-0.5rem)] max-w-[15rem] rounded-xl sm:w-48 md:w-52" />)}</div></div>
          <ProductCards count={4} />
        </>}
        {variant === "content" && <><Skeleton className="h-10 w-2/3" /><Skeleton className="h-5 w-1/3" /><ContentBody /></>}
        {variant === "form" && <div className="mx-auto max-w-3xl space-y-8"><Skeleton className="h-10 w-2/3" /><FormFields count={5} /><Skeleton className="h-11 w-40 rounded-lg" /></div>}
        {variant === "products" && <><Skeleton className="h-9 w-1/3" /><div className="grid gap-6 lg:grid-cols-[16rem_1fr]"><aside className="hidden space-y-6 rounded-xl border border-gray-100 p-5 lg:block"><Skeleton className="h-6 w-2/3" />{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-4 w-full" />)}</aside><div className="space-y-6"><div className="flex justify-between"><Skeleton className="h-8 w-1/3" /><Skeleton className="h-10 w-36 rounded-lg" /></div><ProductCards count={8} /></div></div></>}
        {variant === "categories" && <><Skeleton className="h-9 w-1/3" /><Skeleton className="h-5 w-2/3" /><div className="flex flex-wrap justify-center gap-4">{Array.from({ length: 10 }, (_, i) => <div key={i} className="w-[calc(50%-0.5rem)] max-w-[15rem] overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm sm:w-48 md:w-52 dark:border-gray-800 dark:bg-gray-900"><Skeleton className="aspect-[3/4] w-full rounded-none" /><div className="space-y-3 p-4"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-1/2" /></div></div>)}</div><Skeleton className="h-44 w-full rounded-2xl" /></>}
        {variant === "product" && <><Skeleton className="h-5 w-1/3" /><div className="grid gap-8 md:grid-cols-2"><Skeleton className="aspect-square rounded-2xl" /><div className="space-y-5 pt-2"><Skeleton className="h-8 w-4/5" /><Skeleton className="h-5 w-1/3" /><Skeleton className="h-9 w-1/4" /><ContentBody /><Skeleton className="h-12 w-full rounded-lg" /></div></div><Skeleton className="h-8 w-1/3" /><ProductCards count={4} /></>}
        {variant === "cart" && <><Skeleton className="h-9 w-1/3" /><div className="grid gap-8 lg:grid-cols-[1fr_22rem]"><div className="space-y-4">{Array.from({ length: 3 }, (_, i) => <div key={i} className="flex gap-4 rounded-xl border border-gray-100 p-4"><Skeleton className="h-24 w-24 shrink-0 rounded-lg" /><div className="flex-1 space-y-3"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-4 w-1/3" /><Skeleton className="h-9 w-28" /></div></div>)}</div><div className="space-y-5 rounded-xl border border-gray-100 p-6"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-11 w-full rounded-lg" /></div></div></>}
        {variant === "checkout" && <><Skeleton className="h-9 w-1/3" /><div className="grid gap-8 lg:grid-cols-[1fr_22rem]"><div className="space-y-6 rounded-xl border border-gray-100 p-6"><Skeleton className="h-6 w-1/3" /><FormFields count={5} /></div><div className="space-y-5 rounded-xl border border-gray-100 p-6"><Skeleton className="h-6 w-1/2" />{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-5 w-full" />)}<Skeleton className="h-12 w-full rounded-lg" /></div></div></>}
        {variant === "account" && <><Skeleton className="h-9 w-1/3" /><div className="grid gap-6 md:grid-cols-[15rem_1fr]"><aside className="space-y-3 rounded-xl border border-gray-100 p-5">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}</aside><div className="space-y-5 rounded-xl border border-gray-100 p-6"><Skeleton className="h-7 w-1/3" /><FormFields count={4} /></div></div></>}
        {variant === "dashboard" && <><Skeleton className="h-9 w-1/3" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div><div className="space-y-4 rounded-xl border border-gray-100 p-5">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div></>}
      </div>
    </main>
  );
}
