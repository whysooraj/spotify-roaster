const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI || 'http://localhost:3000/api/auth/callback';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function getAuthUrl(state) {
    if (!CLIENT_ID) {
        throw new Error('SPOTIFY_CLIENT_ID is not configured');
    }
    const scope = 'user-top-read user-read-private user-read-recently-played';
    const params = new URLSearchParams({
        response_type: 'code',
        client_id: CLIENT_ID,
        scope: scope,
        redirect_uri: REDIRECT_URI,
    });
    if (state) {
        params.append('state', state);
    }
    return `https://accounts.spotify.com/authorize?${params.toString()}`;
}

export async function exchangeCodeForTokens(code, maxRetries = 3) {
    const authHeader = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
    let attempt = 0;

    while (attempt <= maxRetries) {
        const response = await fetch('https://accounts.spotify.com/api/token', {
            method: 'POST',
            headers: {
                'Authorization': `Basic ${authHeader}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                grant_type: 'authorization_code',
                code: code,
                redirect_uri: REDIRECT_URI,
            }),
        });

        if (response.status === 429 && attempt < maxRetries) {
            const retryAfterHeader = response.headers.get('Retry-After');
            const retryAfterSec = retryAfterHeader ? parseInt(retryAfterHeader, 10) : Math.pow(2, attempt);
            const waitMs = Math.max(1, isNaN(retryAfterSec) ? 1 : retryAfterSec) * 1000;
            console.warn(`Spotify rate limited (429) on token exchange. Waiting ${waitMs}ms before retry ${attempt + 1}/${maxRetries}...`);
            await sleep(waitMs);
            attempt++;
            continue;
        }

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Spotify token exchange failed: ${response.status} ${errorText}`);
        }

        return response.json();
    }
}

export async function fetchSpotifyApi(endpoint, token, maxRetries = 3) {
    let attempt = 0;

    while (attempt <= maxRetries) {
        const response = await fetch(`https://api.spotify.com/v1/${endpoint}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });

        if (response.status === 429 && attempt < maxRetries) {
            const retryAfterHeader = response.headers.get('Retry-After');
            const retryAfterSec = retryAfterHeader ? parseInt(retryAfterHeader, 10) : Math.pow(2, attempt);
            const waitMs = Math.max(1, isNaN(retryAfterSec) ? 1 : retryAfterSec) * 1000;
            console.warn(`Spotify rate limited (429) on ${endpoint}. Waiting ${waitMs}ms before retry ${attempt + 1}/${maxRetries}...`);
            await sleep(waitMs);
            attempt++;
            continue;
        }

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Spotify API error on ${endpoint}: ${response.status} ${errorText}`);
        }

        return response.json();
    }
}

export async function getTopArtists(token, limit = 15) {
    const data = await fetchSpotifyApi(`me/top/artists?limit=${limit}&time_range=medium_term`, token);
    return data.items || [];
}

export async function getTopTracks(token, limit = 15) {
    const data = await fetchSpotifyApi(`me/top/tracks?limit=${limit}&time_range=medium_term`, token);
    return data.items || [];
}

export async function getAudioFeatures(token, trackIds) {
    if (!trackIds || trackIds.length === 0) return [];
    try {
        const ids = trackIds.slice(0, 100).join(',');
        const data = await fetchSpotifyApi(`audio-features?ids=${ids}`, token);
        return data.audio_features || [];
    } catch (e) {
        console.error('Failed to fetch audio features, Spotify app might not have permission:', e);
        return [];
    }
}

export async function getRecentlyPlayedTracks(token, limit = 15) {
    const data = await fetchSpotifyApi(`me/player/recently-played?limit=${limit}`, token);
    return data.items || [];
}
