import { exchangeCodeForTokens, getTopArtists, getTopTracks, getAudioFeatures, fetchSpotifyApi, getRecentlyPlayedTracks, setCachedToken, getCachedToken } from '@/lib/spotify';
import { generateAIRoast } from '@/lib/roaster';
import { getOrCreateOwnerToken, hashOwnerToken, setOwnerCookie } from '@/lib/owner';
import { saveRoast } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const errorParam = searchParams.get('error');

    // Handle user cancellation or Spotify error parameter
    if (errorParam) {
        console.warn('Spotify authorization error:', errorParam);
        const baseUrl = new URL(request.url).origin;
        return NextResponse.redirect(`${baseUrl}/?error=${encodeURIComponent(errorParam)}`);
    }

    // CSRF State parameter validation
    const storedState = request.cookies.get('spotify_auth_state')?.value;
    if (!state || !storedState || state !== storedState) {
        console.error('OAuth state mismatch: received', state, 'expected', storedState);
        return NextResponse.json(
            { error: 'Invalid or missing OAuth state parameter. CSRF verification failed.' },
            { status: 403 }
        );
    }

    if (!code) {
        return NextResponse.json({ error: 'Authorization code missing' }, { status: 400 });
    }

    try {
        // 1. Exchange authorization code for access token or use cached token
        const cachedSession = request.cookies.get('spotify_session_id')?.value;
        let tokens = null;
        let accessToken = null;

        if (cachedSession) {
            const cached = getCachedToken(cachedSession);
            if (cached) {
                accessToken = cached.accessToken;
            }
        }

        if (!accessToken) {
            tokens = await exchangeCodeForTokens(code);
            accessToken = tokens.access_token;
        }

        // 2. Fetch User Profile, Top Artists, and Top Tracks with robust fallbacks
        let profile = { display_name: 'Spotify Listener', id: 'spotify_listener', images: [] };
        let rawArtists = [];
        let rawTracks = [];
        let rawRecentlyPlayed = [];

        try {
            profile = await fetchSpotifyApi('me', accessToken);
        } catch (e) {
            console.error('Failed to fetch profile:', e);
        }

        try {
            rawArtists = await getTopArtists(accessToken, 15);
        } catch (e) {
            console.error('Failed to fetch top artists:', e);
        }

        try {
            rawTracks = await getTopTracks(accessToken, 15);
        } catch (e) {
            console.error('Failed to fetch top tracks:', e);
        }

        try {
            rawRecentlyPlayed = await getRecentlyPlayedTracks(accessToken, 15);
        } catch (e) {
            console.error('Failed to fetch recently played:', e);
        }

        const artists = (Array.isArray(rawArtists) ? rawArtists : []).filter(Boolean);
        const tracks = (Array.isArray(rawTracks) ? rawTracks : []).filter(Boolean);
        const recentlyPlayed = (Array.isArray(rawRecentlyPlayed) ? rawRecentlyPlayed : []).filter(Boolean);

        // Handle case where account is brand new or empty
        const isEmptyAccount = artists.length === 0 && tracks.length === 0;

        // 3. Fetch Audio Features for top tracks
        const trackIds = tracks.map(t => t?.id).filter(Boolean);
        const audioFeatures = trackIds.length > 0 ? await getAudioFeatures(accessToken, trackIds) : [];

        // 4. Compute Signals with comprehensive null safety
        // A. Popularity
        let totalPopularity = 0;
        let validPopularityTracks = 0;
        tracks.forEach(t => {
            if (t && typeof t.popularity === 'number') {
                totalPopularity += t.popularity;
                validPopularityTracks++;
            }
        });
        const hasPopularity = validPopularityTracks > 0;
        const avgPopularity = hasPopularity ? Math.round(totalPopularity / validPopularityTracks) : 50;

        // B. Genres (defend against missing, non-array, or sparse genres)
        const genreCounts = {};
        artists.forEach(artist => {
            if (artist && Array.isArray(artist.genres)) {
                artist.genres.forEach(g => {
                    if (g && typeof g === 'string') {
                        genreCounts[g] = (genreCounts[g] || 0) + 1;
                    }
                });
            }
        });
        const sortedGenres = Object.entries(genreCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([genre]) => genre);

        // C. Audio Vibe Metrics (Valence, Energy, Danceability)
        let totalValence = 0, totalEnergy = 0, totalDanceability = 0;
        let validFeaturesCount = 0;

        (Array.isArray(audioFeatures) ? audioFeatures : []).forEach(feat => {
            if (feat && typeof feat.valence === 'number' && typeof feat.energy === 'number' && typeof feat.danceability === 'number') {
                totalValence += feat.valence;
                totalEnergy += feat.energy;
                totalDanceability += feat.danceability;
                validFeaturesCount++;
            }
        });

        const hasAudioFeatures = validFeaturesCount > 0;
        const vibe = hasAudioFeatures ? {
            valence: totalValence / validFeaturesCount,
            energy: totalEnergy / validFeaturesCount,
            danceability: totalDanceability / validFeaturesCount,
        } : null;

        const artistNames = artists.map(a => a?.name).filter(Boolean);
        const trackNames = tracks.map(t => t?.name).filter(Boolean);
        const recentlyPlayedNames = recentlyPlayed
            .filter(item => item?.track?.name)
            .map(item => {
                const trackName = item.track.name;
                const trackArtists = Array.isArray(item.track.artists)
                    ? item.track.artists.filter(a => a?.name).map(a => a.name).join(', ')
                    : 'Unknown Artist';
                return `${trackName} by ${trackArtists || 'Unknown'}`;
            });

        const signals = {
            popularity: avgPopularity,
            genres: sortedGenres,
            vibe,
            artistNames,
            trackNames,
            recentlyPlayed: recentlyPlayedNames,
            hasPopularity,
            hasAudioFeatures,
            isEmptyAccount,
        };

        // 5. Generate Roast
        const roastResult = await generateAIRoast(signals);

        const { token: ownerToken, isNew: isNewOwner } = getOrCreateOwnerToken(request);

        // 6. Save Roast to Database with safe mapping
        const savedRoast = await saveRoast({
            spotify_user: profile?.display_name || profile?.id || 'Spotify Listener',
            user_avatar: profile?.images?.[0]?.url || null,
            owner_hash: hashOwnerToken(ownerToken),
            signals,
            title: roastResult.title || 'The Mystery Listener',
            roast_text: roastResult.roast || 'Your taste defies all logic and comprehension.',
            level: roastResult.level || 'UNCLASSIFIED',
            is_premium_restricted: false,
            is_offline: roastResult.isOffline || false,
            // Store top lists for rendering on results and share pages
            top_artists: artists.slice(0, 5).map(a => ({
                name: a?.name || 'Unknown Artist',
                genres: Array.isArray(a?.genres) ? a.genres.filter(Boolean).slice(0, 2) : [],
                image: a?.images?.[0]?.url || null
            })),
            top_tracks: tracks.slice(0, 5).map(t => ({
                name: t?.name || 'Unknown Track',
                artist: Array.isArray(t?.artists) ? t.artists.filter(art => art?.name).map(art => art.name).join(', ') : 'Unknown Artist',
                image: t?.album?.images?.[0]?.url || null
            }))
        });

        // 7. Store session in cookie and cache token, clear state cookie, and redirect to results page
        const baseUrl = new URL(request.url).origin;
        const redirectResponse = NextResponse.redirect(`${baseUrl}/results?id=${savedRoast.id}`);
        redirectResponse.cookies.delete('spotify_auth_state');

        // Session caching
        const sessionId = cachedSession || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2));
        if (tokens) {
            setCachedToken(sessionId, tokens);
        }
        if (profile?.id) {
            setCachedToken(`user:${profile.id}`, tokens || { access_token: accessToken, expires_in: 3600 });
        }

        const reqProto = request.headers.get('x-forwarded-proto') || new URL(request.url).protocol.replace(':', '');
        const isHttps = reqProto === 'https';

        redirectResponse.cookies.set('spotify_session_id', sessionId, {
            httpOnly: true,
            secure: isHttps,
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });
        if (isNewOwner) setOwnerCookie(redirectResponse, ownerToken, request);

        return redirectResponse;

    } catch (error) {
        console.error('Spotify OAuth Callback Error:', error);
        return NextResponse.json({ error: 'OAuth Callback failed', details: error.message }, { status: 500 });
    }
}
