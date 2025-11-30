import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    // Get the keys from cookies
    const consumerKey = request.cookies.get('splitwise_consumer_key');
    const consumerSecret = request.cookies.get('splitwise_consumer_secret');

    // If keys are missing and we are not on the login page, redirect to login
    if ((!consumerKey || !consumerSecret) && !request.nextUrl.pathname.startsWith('/login')) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // If keys are present and we are on the login page, redirect to dashboard
    if (consumerKey && consumerSecret && request.nextUrl.pathname.startsWith('/login')) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api/login (API routes)
         * - api/logout
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api/login|api/logout|_next/static|_next/image|favicon.ico).*)',
    ],
};
