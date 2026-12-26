import Container from "@/components/Container";
import { generateSEO } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import PrivacyPolicyNavigation from "./PrivacyPolicyNavigation";
import styles from "./privacy-policy.module.css";

export const metadata: Metadata = generateSEO({
  title: "Privacy Policy | AweGift",
  description:
    "Learn how AweGift, operated by M Design, collects, uses, shares, and protects personal information.",
  url: "/privacy-policy",
});

const sectionClass =
  "scroll-mt-28 border-b border-gray-200 pb-8 last:border-0 dark:border-gray-800 sm:pb-10";
const headingClass =
  "text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-2xl";
const paragraphClass =
  "mt-4 text-[15px] leading-7 text-gray-700 dark:text-gray-300 sm:text-base sm:leading-8";
const listClass =
  "mt-4 list-disc space-y-2 pl-6 text-[15px] leading-7 text-gray-700 marker:text-theme-color dark:text-gray-300 sm:text-base sm:leading-8";

export default function PrivacyPolicyPage() {
  return (
    <main
      className={`${styles.page} py-10 text-gray-900 dark:text-gray-100 sm:py-14 lg:py-16`}
    >
      <Container>
        <header className="mx-auto max-w-4xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-theme-color">
            AweGift · M Design
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-950 dark:text-white sm:text-4xl lg:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-gray-600 dark:text-gray-300 sm:text-lg sm:leading-8">
            This policy explains how M Design handles personal information when
            you visit AweGift, contact us, create an account, request a quote,
            or place an order.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-l-4 border-theme-color bg-white px-4 py-3 text-sm text-gray-600 shadow-sm dark:bg-gray-900 dark:text-gray-300">
            <p>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                Effective:
              </span>{" "}
              22 November 2026
            </p>
            <p>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                Last updated:
              </span>{" "}
              22 November 2026
            </p>
          </div>
        </header>

        <div className="mx-auto mt-10 grid max-w-7xl gap-8 lg:mt-12 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
          <aside className="lg:sticky lg:top-6">
            <PrivacyPolicyNavigation />
          </aside>

          <article className="min-w-0 rounded-2xl border border-gray-200 bg-white px-5 py-7 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:px-8 sm:py-10 lg:px-12">
            <section id="introduction" className={sectionClass}>
              <h2 className={headingClass}>1. Introduction</h2>
              <p className={paragraphClass}>
                AweGift is operated by M Design in Rwanda. In this policy,
                “AweGift,” “M Design,” “we,” and “us” refer to the operator of
                the AweGift website and services.
              </p>
              <p className={paragraphClass}>
                This policy applies to information collected through{" "}
                <a
                  href="https://aweegift.com"
                  className="font-medium text-theme-color underline decoration-orange-300 underline-offset-4 hover:decoration-theme-color"
                >
                  aweegift.com
                </a>{" "}
                and related account, order, quote, and customer-support
                interactions. We aim to handle personal information in
                accordance with applicable law, including Rwanda&apos;s Law No.
                058/2021 relating to the Protection of Personal Data and
                Privacy. This policy does not replace the privacy notices of
                third-party services you use, including a payment provider or
                WhatsApp.
              </p>
            </section>

            <section
              id="information-we-collect"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>2. Information We Collect</h2>
              <p className={paragraphClass}>
                The information collected depends on how you use AweGift. It may
                include:
              </p>
              <ul className={listClass}>
                <li>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Account and profile information:
                  </strong>{" "}
                  name, email address, password hash for password-based
                  accounts, profile image, phone number, saved addresses,
                  account preferences, and (if enabled) two-factor
                  authentication enrollment information. If you choose Google
                  sign-in, Google provides account details needed to
                  authenticate you.
                </li>
                <li>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Orders and quotes:
                  </strong>{" "}
                  items and quantities, delivery address and instructions,
                  contact details, quote request details, order totals, payment
                  method and status, and order or quote history.
                </li>
                <li>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Messages:
                  </strong>{" "}
                  information you submit through the contact form, including
                  your name, email, optional phone number, subject, and message.
                </li>
                <li>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Security and session information:
                  </strong>{" "}
                  login time, device/browser indicators, IP address and
                  user-agent information used for login activity and account
                  security. The contact form also uses a hashed network
                  identifier to limit abusive submissions.
                </li>
                <li>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Images:
                  </strong>{" "}
                  profile images you upload, and product or category images
                  uploaded by authorized store personnel.
                </li>
              </ul>
              <p className={paragraphClass}>
                We do not ask for or store your payment card number or mobile
                money PIN in AweGift. Payment information entered during a
                provider-hosted checkout is handled by that provider under its
                own terms and privacy notice.
              </p>
            </section>

            <section
              id="how-we-use-information"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>3. How We Use Your Information</h2>
              <p className={paragraphClass}>We use information to:</p>
              <ul className={listClass}>
                <li>
                  create and administer accounts and authenticate sign-ins;
                </li>
                <li>process orders, quotes, delivery, and payment status;</li>
                <li>respond to customer questions and service requests;</li>
                <li>
                  send account verification, order, payment, and service
                  messages;
                </li>
                <li>
                  maintain order, quote, and support records for authorized M
                  Design personnel;
                </li>
                <li>
                  protect the website, prevent abuse, and troubleshoot service
                  issues; and
                </li>
                <li>
                  meet applicable legal, accounting, and dispute-resolution
                  obligations.
                </li>
              </ul>
              <p className={paragraphClass}>
                The application includes internal sales and order reporting for
                authorized administrators. We did not identify client-side
                advertising pixels or a third-party web analytics tracker in the
                application code reviewed for this policy.
              </p>
              <p className={paragraphClass}>
                Account verification, order confirmations, payment or service
                updates are transactional messages, not marketing. We did not
                identify an automated promotional campaign sender in the
                application flows reviewed. If M Design sends promotions through
                a separate channel, it should provide any required choice and a
                way to opt out.
              </p>
            </section>

            <section
              id="whatsapp-notifications"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>
                4. WhatsApp and Order Notifications
              </h2>
              <p className={paragraphClass}>
                When an order is placed, AweGift can send an operational order
                notification through the WhatsApp Cloud API to an internal
                WhatsApp recipient used by M Design. The message may include the
                order number and date, customer name, phone and email, delivery
                address and instructions, items and quantities, and payment
                method, payment status, and order totals.
              </p>
              <p className={paragraphClass}>
                This integration is used to alert M Design personnel so they can
                process the order. It is not a promotional WhatsApp campaign and
                is not a message sent to the customer through this integration.
                Meta/WhatsApp processes the message and related delivery
                information under its own terms. Customer order confirmations
                and other account/service messages may also be sent by email or
                through the website.
              </p>
            </section>

            <section
              id="sharing-information"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>5. How We Share Your Information</h2>
              <p className={paragraphClass}>
                We do not sell personal information. We share it only as needed
                to operate AweGift and provide requested services:
              </p>
              <ul className={listClass}>
                <li>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Authorized M Design personnel:
                  </strong>{" "}
                  may access account, contact, quote, payment-status, and order
                  details to provide support, manage orders, and operate the
                  store.
                </li>
                <li>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Service providers:
                  </strong>{" "}
                  Google/Firebase, Cloudinary, PawaPay, Gmail, and Meta/WhatsApp
                  may process relevant information to provide authentication,
                  database, image-hosting, payment, email, or messaging
                  services.
                </li>
                <li>
                  <strong className="text-gray-900 dark:text-gray-100">
                    Legal and safety reasons:
                  </strong>{" "}
                  we may disclose information where required by law or
                  reasonably necessary to protect people, rights, or the
                  operation of AweGift.
                </li>
              </ul>
              <p className={paragraphClass}>
                PawaPay receives payment initiation details such as the order
                reference, amount, and currency. You enter any payment
                credentials on PawaPay&apos;s hosted checkout, not on AweGift.
                We receive payment status and related transaction references
                needed to reconcile an order.
              </p>
            </section>

            <section
              id="storage-security"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>6. Data Storage and Security</h2>
              <p className={paragraphClass}>
                Account, order, quote, contact, notification, and payment
                records are handled using Firebase services, including
                Firestore. Images are handled through Cloudinary and an
                application upload endpoint that stores images in Google Cloud
                Storage. The application may expose uploaded image URLs
                publicly; please do not upload sensitive images.
              </p>
              <p className={paragraphClass}>
                Password-based account passwords are stored as password hashes,
                rather than readable passwords. The application uses
                authentication and server-side access controls for account and
                administrative functions. We take reasonable steps to protect
                information, but no online service or storage system can be
                guaranteed completely secure.
              </p>
            </section>

            <section
              id="data-retention"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>7. Data Retention</h2>
              <p className={paragraphClass}>
                We retain information for as long as reasonably necessary to
                provide the service, maintain business and transaction records,
                address disputes, protect the website, and meet legal
                requirements. The application does not define one automatic
                deletion period for all account, order, quote, contact, payment
                reconciliation, and notification records. Retention may
                therefore depend on the record type and operational or legal
                need.
              </p>
              <p className={paragraphClass}>
                You may request information about a particular record or ask us
                to delete information, subject to applicable legal and business
                record-keeping requirements. M Design should confirm and
                implement a formal retention schedule for each record category.
              </p>
            </section>

            <section id="cookies" className={`${sectionClass} pt-8 sm:pt-10`}>
              <h2 className={headingClass}>
                8. Cookies and Similar Technologies
              </h2>
              <p className={paragraphClass}>
                AweGift uses cookies required for sign-in and security,
                including session, callback, and CSRF-related cookies. The
                website also uses browser local storage to remember your
                selected currency and session storage for limited checkout retry
                state. These browser storage items support site functionality.
              </p>
              <p className={paragraphClass}>
                We did not identify optional advertising or analytics cookies in
                the application code reviewed. The site loads fonts from Google
                Fonts, which may receive technical request information such as
                your IP address and browser details when the font files are
                requested.
              </p>
            </section>

            <section
              id="privacy-rights"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>9. Your Privacy Rights</h2>
              <p className={paragraphClass}>
                Depending on applicable law, you may have the right to request
                access to or correction of your personal information, ask for
                deletion or restriction of processing, object to certain
                processing, request a portable copy, or withdraw consent where
                processing is based on consent. These rights may be subject to
                legal exceptions and verification of your identity.
              </p>
              <p className={paragraphClass}>
                An account data export feature is available to signed-in users.
                To exercise a right or ask a question, email{" "}
                <a
                  className="font-semibold text-theme-color underline decoration-orange-300 underline-offset-4 hover:decoration-theme-color"
                  href="mailto:support@aweegift.com"
                >
                  support@aweegift.com
                </a>{" "}
                or use our{" "}
                <Link
                  className="font-semibold text-theme-color underline decoration-orange-300 underline-offset-4 hover:decoration-theme-color"
                  href="/contact"
                >
                  contact form
                </Link>
                . We may need to verify your identity before responding.
              </p>
            </section>

            <section
              id="childrens-privacy"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>10. Children&apos;s Privacy</h2>
              <p className={paragraphClass}>
                AweGift is a general shopping and business service and is not
                designed to solicit personal information from children. If you
                believe a child has provided personal information to us, please
                contact us so we can review the request and take appropriate
                action in accordance with applicable law.
              </p>
            </section>

            <section
              id="third-party-services"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>
                11. Third-Party Websites and Services
              </h2>
              <p className={paragraphClass}>
                AweGift relies on third-party services, including Google
                sign-in, Firebase/Google Cloud, Google Fonts, Cloudinary,
                Google&apos;s AI service for optional product-image analysis,
                PawaPay, Gmail email delivery, and Meta&apos;s WhatsApp Cloud
                API. When store personnel use the product-description feature,
                selected product images are sent to Google&apos;s AI service to
                suggest catalog text. If you follow a link to another website or
                use a provider-hosted service, that provider&apos;s terms and
                privacy notice apply to its processing. We do not control the
                privacy practices of external websites.
              </p>
            </section>

            <section
              id="international-transfers"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>12. International Data Transfers</h2>
              <p className={paragraphClass}>
                Some service providers may process or store information outside
                Rwanda. The location can depend on the provider, service, and
                configuration. Where information is transferred internationally,
                the transfer must be handled in accordance with applicable
                data-protection requirements. M Design should confirm the
                providers&apos; processing locations and the safeguards or
                contractual arrangements that apply.
              </p>
            </section>

            <section
              id="policy-changes"
              className={`${sectionClass} pt-8 sm:pt-10`}
            >
              <h2 className={headingClass}>
                13. Changes to This Privacy Policy
              </h2>
              <p className={paragraphClass}>
                We may update this policy to reflect changes to AweGift,
                applicable law, or our data practices. The “Last updated” date
                at the top indicates when this version was revised. If a change
                materially affects how information is handled, we will take
                steps to provide notice where required by law.
              </p>
            </section>

            <section id="contact-us" className="scroll-mt-28 pt-8 sm:pt-10">
              <h2 className={headingClass}>14. Contact Us</h2>
              <p className={paragraphClass}>
                For privacy questions or requests, contact M Design, the
                operator of AweGift:
              </p>
              <address className="mt-5 not-italic">
                <p className="font-semibold text-gray-900 dark:text-gray-100">
                  M Design (AweGift)
                </p>
                <p className="mt-2 text-gray-700 dark:text-gray-300">
                  Email:{" "}
                  <a
                    className="font-semibold text-theme-color underline decoration-orange-300 underline-offset-4 hover:decoration-theme-color"
                    href="mailto:support@aweegift.com"
                  >
                    support@aweegift.com
                  </a>
                </p>
                <p className="mt-1 text-gray-700 dark:text-gray-300">
                  Phone:{" "}
                  <a
                    className="font-semibold text-theme-color underline decoration-orange-300 underline-offset-4 hover:decoration-theme-color"
                    href="tel:+250781990310"
                  >
                    +250 781 990 310
                  </a>
                </p>
                <p className="mt-1 text-gray-700 dark:text-gray-300">
                  Kigali, Rwanda
                </p>
              </address>
            </section>
          </article>
        </div>
      </Container>
    </main>
  );
}
