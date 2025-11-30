import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import Splitwise from 'splitwise';

export async function POST(request: Request) {
    try {
        const { consumerKey, consumerSecret } = await request.json();

        if (!consumerKey || !consumerSecret) {
            return NextResponse.json(
                { error: 'Consumer Key and Secret are required' },
                { status: 400 }
            );
        }

        // Verify keys by attempting to create a client and fetch current user
        // Note: The splitwise SDK doesn't validate keys immediately on instantiation,
        // so we need to make a call.
        const sw = Splitwise({
            consumerKey,
            consumerSecret,
        });

        try {
            await sw.getCurrentUser();
        } catch (e) {
            console.error('Splitwise verification failed:', e);
            return NextResponse.json(
                { error: 'Invalid API Keys. Please check and try again.' },
                { status: 401 }
            );
        }

        // Keys are valid, set cookies
        const cookieStore = await cookies();

        // Set cookies with HTTP-only flag for security
        // Expires in 30 days
        const expires = new Date();
        expires.setDate(expires.getDate() + 30);

        cookieStore.set('splitwise_consumer_key', consumerKey, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            expires,
        });

        cookieStore.set('splitwise_consumer_secret', consumerSecret, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            expires,
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
