import Link from "next/link";

interface ViewAllButtonProps {
  href: string;
  children: string;
}

export default function ViewAllButton({ href, children }: ViewAllButtonProps) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#ED4C07] px-5 py-3 text-sm font-semibold leading-none text-white shadow-sm transition-colors duration-200 hover:bg-[#d94305] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ED4C07] focus-visible:ring-offset-2 active:bg-[#c83e04]"
    >
      {children}
      <svg
        aria-hidden="true"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.75}
          d="M5 12h14m-6-6 6 6-6 6"
        />
      </svg>
    </Link>
  );
}
