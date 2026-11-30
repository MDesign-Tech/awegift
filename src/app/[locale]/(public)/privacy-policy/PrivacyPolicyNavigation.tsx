"use client";

import { useEffect, useState } from "react";

export const privacySections = [
  { id: "introduction", title: "Introduction" },
  { id: "information-we-collect", title: "Information We Collect" },
  { id: "how-we-use-information", title: "How We Use Your Information" },
  { id: "whatsapp-notifications", title: "WhatsApp and Order Notifications" },
  { id: "sharing-information", title: "How We Share Your Information" },
  { id: "storage-security", title: "Data Storage and Security" },
  { id: "data-retention", title: "Data Retention" },
  { id: "cookies", title: "Cookies and Similar Technologies" },
  { id: "privacy-rights", title: "Your Privacy Rights" },
  { id: "childrens-privacy", title: "Children's Privacy" },
  { id: "third-party-services", title: "Third-Party Websites and Services" },
  { id: "international-transfers", title: "International Data Transfers" },
  { id: "policy-changes", title: "Changes to This Privacy Policy" },
  { id: "contact-us", title: "Contact Us" },
];

export default function PrivacyPolicyNavigation() {
  const [activeSection, setActiveSection] = useState(privacySections[0].id);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const updateScrollState = () => {
      setShowBackToTop(window.scrollY > 500);

      const activeLine = window.innerHeight * 0.25;
      let currentSection = privacySections[0].id;
      for (const { id } of privacySections) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= activeLine) {
          currentSection = id;
        } else {
          break;
        }
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      ) {
        currentSection = privacySections[privacySections.length - 1].id;
      }
      setActiveSection(currentSection);
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };

  return (
    <>
      <nav
        aria-label="Privacy policy contents"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6"
      >
        <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-gray-900 dark:text-gray-100">
          On this page
        </h2>
        <ol className="mt-4 space-y-1">
          {privacySections.map(({ id, title }, index) => {
            const isActive = activeSection === id;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    const target = document.getElementById(id);
                    if (!target) return;

                    window.history.replaceState(null, "", `#${id}`);
                    target.scrollIntoView({
                      behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                      ).matches
                        ? "instant"
                        : "smooth",
                      block: "start",
                    });
                    setActiveSection(id);
                  }}
                  className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left text-sm leading-5 transition-colors ${
                    isActive
                      ? "bg-orange-50 font-semibold text-theme-color dark:bg-orange-950/40 dark:text-orange-300"
                      : "text-gray-600 hover:bg-gray-50 hover:text-theme-color dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-orange-300"
                  }`}
                >
                  <span className="shrink-0 text-xs tabular-nums opacity-70">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{title}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="fixed bottom-5 right-5 z-40 rounded-full bg-theme-color px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-theme-color sm:bottom-8 sm:right-8"
        >
          Back to top ↑
        </button>
      )}
    </>
  );
}
