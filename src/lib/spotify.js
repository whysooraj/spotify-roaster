const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI || 'http://localhost:3000/api/auth/callback';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Token & Session Cache
// In-memory cache for access tokens and user profile/data to prevent repeated requests
const tokenCache = new Map();

/**
 * Cache an access token along with its expiration and refresh token.
 * @param {string} key - e.g. userId or session identifier
 * @param {object} tokenData - { access_token, refresh_token, expires_in, ... }
 */
export function setCachedToken(key, tokenData) {
    if (!key || !tokenData?.access_token) return;
    const expiresInSec = typeof tokenData.expires_in === 'number' ? tokenData.expires_in : 3600;
    // Buffer expiration by 60 seconds to avoid edge-of-expiry race conditions
    const expiresAt = Date.now() + Math.max(0, expiresInSec - 60) * 1000;

    tokenCache.set(key, {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token || null,
        expiresAt,
        cachedAt: Date.now(),
    });
}

/**
 * Retrieve cached token if still valid.
 * @param {string} key
 * @returns {object|null}
 */
export function getCachedToken(key) {
    if (!key) return null;
    const entry = tokenCache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
        // Expired - purge from cache
        tokenCache.delete(key);
        return null;
    }
    return entry;
}

/**
 * Refresh an expired access token using a refresh token.
 * @param {string} refreshToken
 * @param {number} maxRetries
 * @returns {Promise<object>}
 */
export async function refreshAccessToken(refreshToken, maxRetries = 3) {
    if (!CLIENT_ID || !CLIENT_SECRET) {
        throw new Error('Spotify client credentials are not configured');
    }
    if (!refreshToken) {
        throw new Error('No refresh token provided');
    }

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
                grant_type: 'refresh_token',
                refresh_token: refreshToken,
            }),
        });

        if (response.status === 429 && attempt < maxRetries) {
            const retryAfterHeader = response.headers.get('Retry-After');
            const retryAfterSec = retryAfterHeader ? parseInt(retryAfterHeader, 10) : Math.pow(2, attempt);
            const waitMs = Math.max(1, isNaN(retryAfterSec) ? 1 : retryAfterSec) * 1000;
            console.warn(`Spotify rate limited (429) on token refresh. Waiting ${waitMs}ms before retry ${attempt + 1}/${maxRetries}...`);
            await sleep(waitMs);
            attempt++;
            continue;
        }

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Spotify token refresh failed: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        return data;
    }
}

/**
 * Get a valid access token for a key/user, refreshing automatically if necessary.
 * @param {string} key
 * @param {string} fallbackRefreshToken
 * @returns {Promise<string|null>}
 */
export async function getValidAccessToken(key, fallbackRefreshToken = null) {
    const cached = getCachedToken(key);
    if (cached) {
        return cached.accessToken;
    }

    const entry = tokenCache.get(key);
    const refreshTokenToUse = entry?.refreshToken || fallbackRefreshToken;
    if (refreshTokenToUse) {
        try {
            const newTokens = await refreshAccessToken(refreshTokenToUse);
            setCachedToken(key, {
                access_token: newTokens.access_token,
                refresh_token: newTokens.refresh_token || refreshTokenToUse,
                expires_in: newTokens.expires_in,
            });
            return newTokens.access_token;
        } catch (err) {
            console.error('Failed to auto-refresh Spotify token:', err.message);
            tokenCache.delete(key);
        }
    }
    return null;
}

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
