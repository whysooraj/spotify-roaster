import { getRoastById, updateRoast, saveRoast } from '@/lib/db';
import {
    checkRateLimit,
    getOrCreateOwnerToken,
    hashOwnerToken,
    isRoastOwner,
    setOwnerCookie,
    toPublicRoast,
} from '@/lib/owner';
import { generateAIRoast } from '@/lib/roaster';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        if (!checkRateLimit(request)) {
            return NextResponse.json({ error: 'Too many requests. Try again in a minute.' }, { status: 429 });
        }

        const body = await request.json();
        if (!body || typeof body !== 'object') {
            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
        }

        if (body.is_manual) {
            const { manual_artists } = body;
            if (typeof manual_artists !== 'string' || !manual_artists.trim()) {
                return NextResponse.json({ error: 'Artists are required for manual roast' }, { status: 400 });
            }
            if (manual_artists.length > 500) {
                return NextResponse.json({ error: 'Artist list must be 500 characters or fewer' }, { status: 400 });
            }

            const artists = manual_artists.split(',').map(s => s.trim()).filter(Boolean).slice(0, 15);
            if (artists.length === 0) {
                return NextResponse.json({ error: 'Artists are required for manual roast' }, { status: 400 });
            }

            const { token: ownerToken, isNew: isNewOwner } = getOrCreateOwnerToken(request);
            const signals = {
                popularity: 50,
                genres: [],
                vibe: null,
                artistNames: artists,
                trackNames: [],
                recentlyPlayed: [],
                hasPopularity: false,
                hasAudioFeatures: false,
                isManual: true
            };

            const roastResult = await generateAIRoast(signals);
            const savedRoast = await saveRoast({
                spotify_user: 'Broke AUX User',
                user_avatar: null,
                owner_hash: hashOwnerToken(ownerToken),
                signals,
                title: roastResult.title,
                roast_text: roastResult.roast,
                level: roastResult.level,
                is_offline: roastResult.isOffline || false,
                top_artists: artists.map(name => ({ name, genres: [], image: null })),
                top_tracks: []
            });

            const response = NextResponse.json(toPublicRoast(savedRoast));
            if (isNewOwner) setOwnerCookie(response, ownerToken, request);
            return response;
        }

        const { id, gemini_key } = body;
        if (typeof id !== 'string' || !id.trim()) {
            return NextResponse.json({ error: 'Roast ID is required' }, { status: 400 });
        }
        if (gemini_key !== undefined && gemini_key !== null && typeof gemini_key !== 'string') {
            return NextResponse.json({ error: 'Invalid Gemini API key' }, { status: 400 });
        }
        const cleanKey = typeof gemini_key === 'string' && gemini_key.trim() ? gemini_key.trim() : null;

        const roast = await getRoastById(id.trim());
        if (!roast) {
            return NextResponse.json({ error: 'Roast not found' }, { status: 404 });
        }
        if (!isRoastOwner(request, roast)) {
            return NextResponse.json({ error: 'Only the creator can re-roll this roast' }, { status: 403 });
        }

        const aiResult = await generateAIRoast(roast.signals, cleanKey);

        if (aiResult.isOffline && cleanKey) {
            return NextResponse.json({ error: 'Failed to generate AI roast. Please check your Gemini API key.' }, { status: 400 });
        }
        if (aiResult.isOffline && !roast.is_offline) {
            return NextResponse.json({ error: 'AI service unavailable. Keeping your existing roast.' }, { status: 502 });
        }

        const updatedRoast = await updateRoast(id.trim(), {
            title: aiResult.title,
            roast_text: aiResult.roast,
            level: aiResult.level,
            is_offline: aiResult.isOffline
        });

        return NextResponse.json(toPublicRoast(updatedRoast));
    } catch (error) {
        console.error('Error regenerating roast:', error);
        return NextResponse.json({ error: 'Failed to regenerate roast' }, { status: 500 });
    }
}
