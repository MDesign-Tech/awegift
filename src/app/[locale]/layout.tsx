import {hasLocale} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import {getTranslations} from 'next-intl/server';
import {headers} from 'next/headers';
import {cookies} from 'next/headers';
import {SITE_URL} from '@/lib/seo';
import InternationalizationProvider, {type Locale} from '@/components/InternationalizationProvider';

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'SEO'});
  const requestHeaders = await headers();
  const localizedPath = requestHeaders.get('x-awegift-localized-pathname') || `/${locale}`;
  const path = localizedPath.replace(/^\/(en|fr|rw)(?=\/|$)/, '') || '/';
  const localizedUrls = Object.fromEntries(routing.locales.map((language) => [language, new URL(`/${language}${path === '/' ? '' : path}`, SITE_URL).href]));
  const canonical = new URL(localizedPath, SITE_URL).href;
  return {
    title: t('title'),
    description: t('description'),
    alternates: {canonical, languages: localizedUrls},
    openGraph: {url: canonical, locale: locale === 'rw' ? 'rw_RW' : locale === 'fr' ? 'fr_RW' : 'en_RW'}
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function LocaleLayout({
  children,
  params
}: Readonly<{children: React.ReactNode; params: Promise<{locale: string}>}>) {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const savedLocale = (await cookies()).get('NEXT_LOCALE')?.value;
  const initialLocale = hasLocale(routing.locales, savedLocale) ? savedLocale : locale;
  return (
    <InternationalizationProvider initialLocale={initialLocale as Locale}>
      {children}
    </InternationalizationProvider>
  );
}
