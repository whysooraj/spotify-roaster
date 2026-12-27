export function hasRealPopularity(signals) {
    if (!signals || signals.isManual || signals.hasPopularity === false) return false;
    return typeof signals.popularity === 'number' && Number.isFinite(signals.popularity);
}

export function getRealVibe(signals) {
    if (!signals || signals.isManual || signals.hasAudioFeatures === false) return null;
    const v = signals.vibe;
    if (!v || typeof v.valence !== 'number' || typeof v.energy !== 'number') return null;
    const danceability = typeof v.danceability === 'number' ? v.danceability : 0.5;
    if (signals.hasAudioFeatures !== true && v.valence === 0.5 && v.energy === 0.5 && danceability === 0.5) {
        return null;
    }
    return { valence: v.valence, energy: v.energy, danceability };
}

export function cleanGenres(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((g) => typeof g === 'string' && g.trim() && g.trim().toLowerCase() !== 'manual taste');
}

export function calculateArchetype(signals) {
    const genres = cleanGenres(signals?.genres);
    const hasGenre = (g) => genres.some((genre) => genre.toLowerCase().includes(g.toLowerCase()));
    const popularity = hasRealPopularity(signals) ? signals.popularity : null;
    const vibe = getRealVibe(signals);

    if (hasGenre('k-pop') || hasGenre('j-pop') || hasGenre('anime')) {
        return { archetype: 'Stream Count Loyalist', tag: 'Fandom rotation' };
    }
    if (hasGenre('shoegaze') || hasGenre('dream pop') || hasGenre('slowcore')) {
        return { archetype: 'Wall of Reverb', tag: 'Buried vocals' };
    }
    if (hasGenre('hyperpop') || hasGenre('glitchcore')) {
        return { archetype: 'Distorted Pop', tag: 'Loud synths' };
    }
    if (hasGenre('bedroom pop') || hasGenre('indie surf')) {
        return { archetype: 'Bedroom Indie', tag: 'Lo-fi guitars' };
    }
    if (hasGenre('emo') || hasGenre('midwest emo') || hasGenre('screamo')) {
        return { archetype: 'Midwest Emo Loop', tag: 'Old grudges' };
    }
    if (hasGenre('metal') || hasGenre('deathcore') || hasGenre('metalcore')) {
        return { archetype: 'Heavy Rotation', tag: 'Double kick drums' };
    }
    if (hasGenre('punk') || hasGenre('post-punk') || hasGenre('grunge')) {
        return { archetype: 'Garage & Grunge', tag: 'Distorted guitars' };
    }
    if (hasGenre('techno') || hasGenre('house') || hasGenre('trance') || hasGenre('drum and bass') || hasGenre('edm') || hasGenre('dubstep')) {
        return { archetype: 'Four on the Floor', tag: 'Club tempo' };
    }
    if (hasGenre('classical') || hasGenre('orchestral') || hasGenre('soundtrack') || hasGenre('score')) {
        return { archetype: 'Instrumental Focus', tag: 'No lyrics' };
    }
    if (hasGenre('jazz') || hasGenre('blues') || hasGenre('bossa nova')) {
        return { archetype: 'Late-Night Jazz', tag: 'Odd chords' };
    }
    if (hasGenre('lofi') || hasGenre('chill') || hasGenre('ambient')) {
        return { archetype: 'Background Loop', tag: 'Study beats' };
    }
    if (hasGenre('country') || hasGenre('bluegrass') || hasGenre('americana') || hasGenre('folk')) {
        return { archetype: 'Open Road Rotation', tag: 'Acoustic twang' };
    }
    if (hasGenre('reggaeton') || hasGenre('latin') || hasGenre('afrobeats')) {
        return { archetype: 'Warm Weather Queue', tag: 'Dance tempo' };
    }
    if (hasGenre('rap') || hasGenre('hip hop') || hasGenre('trap') || hasGenre('drill')) {
        return { archetype: 'Heavy Bass Rotation', tag: '808 heavy' };
    }
    if (hasGenre('r&b') || hasGenre('soul') || hasGenre('neo soul')) {
        return { archetype: '2 AM Slow Jams', tag: 'Smooth keys' };
    }
    if (genres.length > 1 && genres[0].toLowerCase().includes('pop') && (genres[1].toLowerCase().includes('metal') || genres[1].toLowerCase().includes('rock'))) {
        return { archetype: 'Genre Whiplash', tag: 'Sharp turns' };
    }
    if (popularity !== null && popularity < 35) {
        return { archetype: 'Deep Cut Digger', tag: 'Off-chart' };
    }
    if (popularity !== null && popularity < 45) {
        return { archetype: 'Under the Radar', tag: 'Less mainstream' };
    }
    if (vibe && vibe.energy > 0.75 && vibe.valence < 0.35) {
        return { archetype: 'Loud and Bleak', tag: 'High intensity' };
    }
    if (vibe && vibe.valence < 0.35 && vibe.energy < 0.35) {
        return { archetype: 'Quiet and Gloomy', tag: 'Low energy' };
    }
    if (vibe && vibe.valence > 0.75 && vibe.energy > 0.75) {
        return { archetype: 'Relentlessly Upbeat', tag: 'High energy' };
    }
    if (popularity !== null && popularity > 82) {
        return { archetype: 'Top Charts Regular', tag: 'Very mainstream' };
    }
    return { archetype: 'Mixed Rotation', tag: 'Hard to pin down' };
}

export function calculateTasteScore(signals) {
    if (!hasRealPopularity(signals)) return null;
    const vibe = getRealVibe(signals);
    return Math.max(12, Math.min(99, Math.round(100 - (signals.popularity * 0.85) - (vibe ? vibe.energy * 8 : 0))));
}

export function truncateAtWord(text, maxChars = 240) {
    const clean = typeof text === 'string' ? text.trim() : '';
    if (clean.length <= maxChars) return clean;
    const sliced = clean.slice(0, maxChars);
    const lastSpace = sliced.lastIndexOf(' ');
    const base = lastSpace > maxChars * 0.6 ? sliced.slice(0, lastSpace) : sliced;
    return `${base.replace(/[,;:\s]+$/, '')}...`;
}
