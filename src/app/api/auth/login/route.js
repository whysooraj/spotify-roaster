import { getAuthUrl } from '@/lib/spotify';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET(request) {
    try {
        if (!process.env.SPOTIFY_CLIENT_ID) {
            return NextResponse.json(
                { error: 'SPOTIFY_CLIENT_ID environment variable is missing. Please configure it in your environment settings.' },
                { status: 500 }
            );
        }

        const redirectUri = process.env.SPOTIFY_REDIRECT_URI || 'http://localhost:3000/api/auth/callback';
        const redirectUrl = new URL(redirectUri);
        const reqUrl = new URL(request.url);
        const reqHost = request.headers.get('x-forwarded-host') || request.headers.get('host') || reqUrl.host;
        const reqProto = request.headers.get('x-forwarded-proto') || reqUrl.protocol.replace(':', '');

        // Ensure cookie is set on the exact same origin Spotify will redirect back to (e.g. 127.0.0.1 vs localhost)
        if (reqHost && reqHost !== redirectUrl.host) {
            return NextResponse.redirect(`${redirectUrl.origin}/api/auth/login`);
        }

        const state = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex');
        const authUrl = getAuthUrl(state);
        const isHttps = redirectUrl.protocol === 'https:' || reqProto === 'https';

        const response = NextResponse.redirect(authUrl);
        response.cookies.set('spotify_auth_state', state, {
            httpOnly: true,
            secure: isHttps,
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
