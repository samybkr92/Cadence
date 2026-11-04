import { NextRequest, NextResponse } from 'next/server';

// Lightweight gate: the session itself is validated by every API route.
export function middleware(req: NextRequest) {
  const hasSession = Boolean(req.cookies.get('cadence_session')?.value);
  const { pathname, search } = req.nextUrl;

  if (pathname.startsWith('/app') && !hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  if ((pathname === '/login' || pathname === '/signup') && hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/app';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/app/:path*', '/login', '/signup'] };
