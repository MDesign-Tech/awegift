"use client";

import {useTranslations} from 'next-intl';
import {useLanguage, type Locale} from '@/components/InternationalizationProvider';

const languages: {code: Locale; label: string}[] = [
  {code: 'en', label: 'English'},
  {code: 'fr', label: 'Français'},
  {code: 'rw', label: 'Kinyarwanda'}
];

export default function LanguageDropdown() {
  const {locale, setLocale} = useLanguage();
  const t = useTranslations('Common');

  function changeLanguage(nextLocale: Locale) {
    if (nextLocale === locale) return;
    setLocale(nextLocale);
    document.cookie = `NEXT_LOCALE=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }

  return (
    <label className="inline-flex items-center">
      <span className="sr-only">{t('language')}</span>
      <select
        aria-label={t('language')}
        value={locale}
        onChange={(event) => {
          const selected = languages.find((language) => language.code === event.target.value);
          if (selected) changeLanguage(selected.code);
        }}
        className="headerTopMenu max-w-28 cursor-pointer rounded bg-transparent py-1 text-white outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
      >
        {languages.map((language) => <option className="text-gray-900" key={language.code} value={language.code}>{language.label}</option>)}
      </select>
    </label>
  );
}
