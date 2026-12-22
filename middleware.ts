import { NextRequest, NextResponse } from 'next/server';
import {
  getSafeRedirectPath,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from '@/lib/session';

const PROTECTED_PAGE_PREFIXES = [
  '/dashboard',
  '/analyze',
  '/history',
  '/repositories',
  '/analysis',
  '/settings',
];

const PROTECTED_API_PREFIXES = [
  '/api/analysis',
  '/api/export',
  '/api/github',
];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = await verifySessionToken(token);

  if (pathname === '/') {
    const target = user ? '/dashboard' : '/login';
    return NextResponse.redirect(new URL(target, req.url));
  }

  if (pathname === '/login' || pathname.startsWith('/login/')) {
    if (user) {
      const redirectTo = getSafeRedirectPath(
        req.nextUrl.searchParams.get('redirect'),
        '/dashboard'
      );
      return NextResponse.redirect(new URL(redirectTo, req.url));
    }
    return NextResponse.next();
  }

  if (matchesPrefix(pathname, PROTECTED_API_PREFIXES)) {
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  if (matchesPrefix(pathname, PROTECTED_PAGE_PREFIXES)) {
    if (!user) {
      const loginUrl = new URL('/login', req.url);
      const requested = `${pathname}${search}`;
      if (requested && requested !== '/dashboard') {
        loginUrl.searchParams.set('redirect', requested);
      }
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
