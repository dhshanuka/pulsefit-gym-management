import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from './lib/auth';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const sessionToken = req.cookies.get('session')?.value;

  let session = null;
  if (sessionToken) {
    session = await decrypt(sessionToken);
  }

  // Define route categories
  const isDashboardRoute = pathname.startsWith('/dashboard');
  const isAuthRoute = pathname === '/login' || pathname === '/signup';

  // 1. Not logged in, trying to access dashboard
  if (isDashboardRoute && !session) {
    const loginUrl = new URL('/login', req.url);
    // Optional: save the redirect path
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Logged in, trying to access auth pages (login/signup)
  if (isAuthRoute && session) {
    if (session.role === 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard/admin', req.url));
    } else {
      return NextResponse.redirect(new URL('/dashboard/member', req.url));
    }
  }

  // 3. Logged in, accessing dashboard root -> redirect to role-specific dashboard
  if (pathname === '/dashboard' && session) {
    if (session.role === 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard/admin', req.url));
    } else {
      return NextResponse.redirect(new URL('/dashboard/member', req.url));
    }
  }

  // 4. Role-based access control inside dashboard
  if (isDashboardRoute && session) {
    const isAdminRoute = pathname.startsWith('/dashboard/admin');
    const isMemberRoute = pathname.startsWith('/dashboard/member');

    if (isAdminRoute && session.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard/member', req.url));
    }

    if (isMemberRoute && session.role !== 'MEMBER') {
      return NextResponse.redirect(new URL('/dashboard/admin', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/signup'],
};
