import { getAuthUrl } from '@/lib/spotify';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET() {
    try {
        if (!process.env.SPOTIFY_CLIENT_ID) {
            return NextResponse.json(
                { error: 'SPOTIFY_CLIENT_ID environment variable is missing. Please configure it in your environment settings.' },
                { status: 500 }
            );
        }

        const state = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex');
        const authUrl = getAuthUrl(state);

        const response = NextResponse.redirect(authUrl);
        response.cookies.set('spotify_auth_state', state, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 15, // 15 minutes
        });

        return response;
    } catch (error) {
        console.error('Error redirecting to Spotify login:', error);
        return NextResponse.json({ error: error.message || 'Failed to initiate login flow' }, { status: 500 });
    }
}
