// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // We only want to log visits to actual pages, not API routes or static files.
  // This regex matches paths that don't start with /api, /_next/static, /_next/image, or have a file extension.
  const isPageRequest = !/^\/(api|_next\/static|_next\/image|favicon\.ico|.*\.png|.*\.jpg|.*\.svg|uploads)/.test(
    request.nextUrl.pathname
  );

  if (isPageRequest) {
    // We don't want to wait for the database call to complete.
    // Fire-and-forget the log request to a dedicated API endpoint.
    fetch(`${request.nextUrl.origin}/api/log-visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pathname: request.nextUrl.pathname }),
    });
  }

  // Continue to the requested page
  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: '/:path*',
};