# AweGift SEO audit and growth plan

Updated 10 December 2026. This report reflects a static source review and public search-result research. The live AweGift site, Search Console, Analytics, Firebase production catalog, and field Core Web Vitals were not available to this workspace, so no claim is made about actual rankings, indexed URLs, conversion rates, or live rich-result validity.

## Codebase audit

The project is a Next.js App Router storefront backed by Firestore, with `en`, `fr`, and `rw` locale prefixes. Product details are server rendered at `/{locale}/products/{Firestore ID}`. The product form already stores SEO title, meta description, keywords, canonical, and image alt text. Category records previously had no SEO metadata fields. The admin and customer areas share locale routes; checkout, accounts, and other private flows need to remain out of search.

| Area | Finding | Change or follow-up |
| --- | --- | --- |
| Metadata | Product metadata did not consume its canonical input and ignored saved SEO title/description. | Product metadata now uses saved English SEO fields, translated fields where provided, a same-site canonical, localized Open Graph locale, social image, and an index toggle. |
| Locale SEO | Locale middleware always redirects to a locale-prefixed path, but sitemap entries were unprefixed. Product and category canonical URLs also omitted locales. | Sitemap and catalog metadata now use `/en`, `/fr`, and `/rw` paths. Product/category hreflang only advertises a translation when both its name/title and description exist, plus the English `x-default`. |
| Sitemap | Sitemap included inactive products and the wrong privacy path; category URLs could include empty categories. | It now lists public/indexable products, public pages, and categories with available products. It uses the actual `/privacy-policy` route and locale alternates. |
| Robots | Rules covered unprefixed private routes but not all locale-prefixed paths. | Added locale-prefixed exclusions alongside the existing API/auth exclusions. Verify the generated route on deployment. |
| Product markup | Product and breadcrumb JSON-LD existed. Availability was inferred from a loose stock value and could overstate inventory. | Product price/range markup uses catalog price data and stock status or managed inventory only. No review markup is added. |
| Organization | Homepage already emits Organization and WebSite JSON-LD with business contact details and Rwanda coverage. | Kept the Organization model (no unverified street address/LocalBusiness claim); corrected localized WebSite URL and actual search query parameter. |
| Category administration | Category SEO was not editable. | Added SEO title, description, keywords, canonical, index toggle, and French/Kinyarwanda content/metadata fields to category form. |
| Product administration | SEO fields existed without an index toggle, localized SEO inputs, social image input, or content health hint. | Added index toggle, translated content/search fields, social image URL, and validation guidance. Existing persistence APIs save these fields. |
| URLs | Product page route uses a Firestore document ID. A product slug exists in records but no slug lookup/redirect route exists. | Kept the current stable route to avoid breaking links. A future slug migration needs ID-to-slug redirects and canonical consistency before it is switched. |
| Categories | Search landing pages currently use the query URL `/{locale}/products?category=...`. | Sitemap and metadata are consistent with the live route. A dedicated category slug route is a future architecture change, not silently substituted here. |
| Blog | No blog/article model, route, or editor is present. | Content plan below is ready to use; a blog CMS/editor remains an implementation gap. |
| Analytics | Admin analytics is sales/order focused. No Search Console or GA4 ingestion is configured in source. | Add property IDs/consent configuration and connect reporting after credentials and consent requirements are established. |
| Performance | Next Image uses AVIF/WebP negotiation and product images are responsive; layout includes local fonts. No lab/field report was available. | Keep image optimization; measure LCP/INP/CLS with PageSpeed and GSC after deployment before setting performance claims or targets. |
| Internal links/alt | Product detail and category views have product/category links; some sitewide labels and decorative assets use generic alt text. | Product detail main image now uses the saved alt text. Review legacy pages and every new upload; use empty alt only for decorative images. |

## Keyword opportunity map

Prioritize product/category pages already backed by real inventory and services. Search volume and difficulty are directional only; no Rwanda-specific keyword volume dataset or Search Console query report was available.

| Priority | Search intent and terms | Best destination | Why / content action |
| --- | --- | --- | --- |
| 1 | custom printing Kigali; printing services Kigali; printing Rwanda | Services page and printing categories | High commercial intent. Clarify actual printing capabilities, ordering steps, artwork requirements, turnaround only when confirmed, and quote/contact path. |
| 1 | corporate gifts Rwanda; branded corporate gifts Kigali; promotional products Rwanda | Corporate/promotional category | High-value business intent. Show actual catalog items, branding options, minimum quantities if known, quote CTA, and procurement FAQs. |
| 1 | personalized gifts Rwanda; customized gifts Kigali; custom gifts online Rwanda | Gifts categories and individual product pages | Strong fit for existing catalogue. Use specific product names, gifting occasions only when relevant, personalization steps, and real prices or quote messaging. |
| 2 | custom packaging Rwanda; branded packaging Kigali; printed boxes Rwanda | Packaging category | Commercial intent and relevant service set. Build useful category copy and link to the actual packaging products. |
| 2 | business cards Kigali; banners printing Kigali; branded mugs Rwanda; lanyards Kigali | Individual category/product pages | Product-specific transactional searches. Create pages only for categories supported by active stock/services. |
| 2 | birthday gifts Kigali; wedding gifts Rwanda; graduation gifts Rwanda | Occasion landing pages or editorial guides | Build only when there are enough appropriate products and unique advice; link directly to relevant products. |
| 3 | where to buy customized gifts in Kigali; best personalized gifts in Rwanda | Blog guides | Informational research that can support internal links to relevant products and categories. Avoid unsupported “best” claims. |

## Competitor observations

Public search results surfaced several relevant Rwanda businesses. These are observations from their published pages, not a verified ranking report or keyword list:

- [CLICK-PRESS](https://www.clickpressltd.com/) exposes a large product shop with visible starting prices, product categories, WhatsApp ordering, design proofing, and Kigali/nationwide delivery information. Opportunity: AweGift can compete with clearer product-specific content, rich product data, and consistent category discovery.
- [Kigali Sun Ltd](https://www.kigalisun.rw/) describes integrated print, branding, packaging, corporate clothing, and promotional gift services, with company history, client counts, and contact/location details. Opportunity: build detailed service/category pages and real portfolio evidence without copying their claims.
- [Celebrate Gifts](https://shop.celebrate.rw/) is positioned in local gift retail. Opportunity: differentiate AweGift around custom products, business gifting, print/branding catalogue breadth, and transparent quote/order workflow.
- [Brantra](https://brantra.rw/) and [First Choice Africa](https://www.firstchoiceafrica.com/) describe printing, branding, promotional products, and business/event customers. Opportunity: build genuinely useful industry and product pages supported by actual AweGift examples.

Search-result tools did not provide reliable keyword-level ranking positions or traffic estimates. Use a rank tracker configured for Rwanda and GSC query/page reports to turn this initial landscape into a measured competitor matrix.

## Search Console and analytics setup

1. Verify `aweegift.com` as a Domain property in Google Search Console using a DNS TXT record. Keep the existing HTML verification file only as a secondary method if still needed.
2. After deployment, open `https://aweegift.com/robots.txt` and `https://aweegift.com/sitemap.xml`. Confirm sitemap response is successful and only expected locale-prefixed canonical URLs appear. Submit the sitemap URL in Search Console.
3. Inspect the home page, one English/French/Kinyarwanda URL, one product, one category, and a private checkout URL with URL Inspection. Confirm server-rendered title, description, canonical, robots, language links, and rendered content.
4. Review Page indexing, Sitemaps, Core Web Vitals, HTTPS, and enhancement reports weekly for the first month. A submitted URL is not proof of indexing.
5. Create a GA4 web stream for `aweegift.com`, configure consent behavior for the markets served, and track product view, add-to-cart, checkout start, purchase confirmation, and quote request. Do not emit purchase events from an unverified browser return; use the server-confirmed order/payment state.
6. Link GA4 and Search Console properties. Keep weekly reports for clicks, impressions, CTR, average position, landing page, locale, product/category, and confirmed organic revenue.

## Rwanda local SEO guidance

- Claim or verify the Google Business Profile for the real operating business. Use the actual public-facing name and choose the business category that best describes the operation. Add a street address only if customers are genuinely served there and the operator chooses to publish it; otherwise configure a legitimate service area if the profile supports the business model.
- Keep the business name, phone, website, hours, and service details consistent across the site and profile. Add `utm_source=google&utm_medium=organic&utm_campaign=business_profile` to the profile website link for GA4 attribution.
- Ask real customers for honest reviews through the profile's normal request flow; never import reviews into structured data or offer rewards for positive reviews.
- Target Kigali and wider Rwanda in category/service copy only where orders or services are actually available. Gasabo, Kicukiro, and Nyarugenge pages need distinct, useful service information and delivery/service coverage before they should be created; do not publish city pages that just swap place names.

## Structured data validation

The code now emits Organization and WebSite markup on the home page, Product and BreadcrumbList markup on product pages, and CollectionPage/BreadcrumbList markup on the category listing. Quote-based products do not receive made-up prices. Review markup is intentionally absent. A source build checks TypeScript/Next compilation but does not validate Google rich-result eligibility. After deployment, validate representative pages using Google's Rich Results Test and Schema.org Validator; fix warnings only when the underlying page visibly supports the data.

## 90-day growth plan

**Days 1–14: establish clean measurement.** Deploy the SEO metadata/sitemap changes, submit sitemap, inspect canonical/language output, configure GA4 and GSC, document baseline queries and landing pages, and fix any discovered 404s/indexing exclusions. Confirm business contact details and service coverage with the team.

**Days 15–30: improve money pages.** Review every published product for accurate title, unique description, correct image alt, real price/quote model, category association, and index setting. Prioritize active categories for custom gifts, printing, packaging, corporate gifts, and promotional products. Add helpful copy based on confirmed product/service details.

**Days 31–60: publish useful supporting content.** Start with two reviewed articles per month: a practical guide to personalized gifts in Rwanda and a corporate gifting/branding procurement guide. Add occasion guides only when product coverage supports them. Include first-hand process details, original photos, and links to relevant categories/products. Track article assisted conversions.

**Days 61–90: expand what works.** Compare GSC query growth, qualified organic sessions, quote/cart actions, and confirmed purchases by landing page and language. Improve pages gaining impressions but low CTR; add content where queries show unmet intent; consolidate weak/overlapping pages; validate internal links and mobile CWV. Set the next quarter's page/content priorities using measured demand and margin.

## Remaining work and limits

- Create a secure blog publishing workflow and Article metadata after choosing an editor/storage model.
- Add URL slug routing and permanent redirects before replacing existing product ID URLs.
- Consider dedicated `/categories/{slug}` pages after confirming a stable category route and product filtering contract.
- Add GA4/Search Console credentials and consent configuration; there are no credentials in the source code, and none were assumed.
- Confirm the current business email/phone, order coverage, delivery locations, and service claims with the operator before extending local SEO copy or adding LocalBusiness schema.
- Obtain live Search Console and CrUX/PageSpeed data before claiming indexing, ranking, conversion, or Core Web Vitals improvement.
