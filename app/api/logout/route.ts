import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
    const cookieStore = await cookies();

    cookieStore.delete('splitwise_consumer_key');
    cookieStore.delete('splitwise_consumer_secret');

    return NextResponse.json({ success: true });
}
