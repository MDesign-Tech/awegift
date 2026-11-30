import {NextRequest, NextResponse} from 'next/server';
import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';

const handleI18n = createMiddleware(routing);
const localeSet = new Set<string>(routing.locales);

export function proxy(request: NextRequest) {
  const {pathname} = request.nextUrl;
  if (pathname.startsWith('/api/') || pathname.startsWith('/dashboard') || pathname.startsWith('/_next/') || pathname.startsWith('/_vercel/') || /\.[^/]+$/.test(pathname)) return NextResponse.next();
  const firstSegment = pathname.split('/')[1];
  if (localeSet.has(firstSegment)) {
    const saved = request.cookies.get('NEXT_LOCALE')?.value;
    if (saved && localeSet.has(saved) && saved !== firstSegment) {
      const destination = request.nextUrl.clone();
      destination.pathname = `/${saved}${pathname.slice(firstSegment.length + 1)}`;
      return NextResponse.redirect(destination);
    }
    request.headers.set('x-awegift-localized-pathname', pathname);
    return handleI18n(request);
  }
  const saved = request.cookies.get('NEXT_LOCALE')?.value;
  const locale = saved && localeSet.has(saved) ? saved : routing.defaultLocale;
  const destination = request.nextUrl.clone();
  destination.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(destination);
}

export const config = {matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']};
