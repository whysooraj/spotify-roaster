import { cleanGenres, getRealVibe, hasRealPopularity } from './archetype.js';

function pickRandom(arr) {
    if (!arr || arr.length === 0) return '';
    return arr[Math.floor(Math.random() * arr.length)];
}

function parseRecentEntry(entry) {
    if (typeof entry !== 'string' || !entry.trim()) return { track: '', artist: '' };
    const idx = entry.lastIndexOf(' by ');
    if (idx === -1) return { track: entry.trim(), artist: '' };
    return {
        track: entry.slice(0, idx).trim(),
        artist: entry.slice(idx + 4).trim(),
    };
}

function getRealPopularity(signals) {
    return hasRealPopularity(signals) ? signals.popularity : null;
}

function describeVibePlain(vibe) {
    if (!vibe) return '';
    const notes = [];
    if (vibe.valence < 0.35) notes.push('bleak or sad');
    else if (vibe.valence > 0.68) notes.push('sunny or upbeat');
    if (vibe.energy < 0.38) notes.push('quiet and low-energy');
    else if (vibe.energy > 0.72) notes.push('loud and aggressive');
    if (vibe.danceability > 0.74) notes.push('mostly danceable');
    else if (vibe.danceability < 0.35) notes.push('hard to dance to');
    return notes.join(', ');
}

function describePopularityPlain(popularity) {
    if (popularity === null) return '';
    if (popularity >= 80) return 'almost entirely chart hits';
    if (popularity >= 65) return 'mostly mainstream';
    if (popularity <= 30) return 'very obscure deep cuts';
    if (popularity <= 45) return 'mostly outside the mainstream';
    return '';
}

const SYSTEM_INSTRUCTION = `You roast people's music taste the way a blunt friend does in a group chat.

Style:
- Plain, casual, specific. Write like someone texting off the top of their head, not a comedy writer turning in a draft.
- Pick 1 or 2 real details (a weird pairing, a specific track, a gap between recent plays and usual picks) and stop once the joke lands. Do not cover every artist or detail listed.
- 2 to 4 sentences, roughly 35 to 75 words. Vary sentence length naturally. Contractions are fine.
- No em dashes. No stacked semicolons for punchlines.

Avoid these AI-sounding patterns:
- "You spent years building an identity around X, only to Y"
- "Your all-time list claims X, but your recent history proves Y"
- "You aren't X, you're Y" / "It's not X, it's Y" / "pretending X when it's really Y"
- "curated a whole personality", "tortured soul", "rain-streaked windows", "staring at the ceiling", "sobbing in your car", "existential crisis", "emotional support"
- Rhetorical setup questions ("Who are you trying to fool?", "Why are you like this?")
- Stock clichés: NPC, algorithmic, main character, touch grass, beige paint, therapy, delulu, red flag, chokehold, parasocial, aux cord dictator, restraining order
- Never quote raw numbers, percentages, or Spotify terms like valence, energy, danceability, popularity, or stats.
- Never invent songs, albums, or habits that aren't backed by the input.

Voice and length examples (never reuse their words, jokes, or artists):
- "Five straight months of Frank Ocean and then a random Pitbull track at the top of your recents is funny. I'm not even sure which one you were actually feeling."
- "Every pick here sounds like it belongs in a shoe store dressing room. You didn't even sneak in one embarrassing song to prove you're a real person."
- "Putting Slayer right next to Norah Jones is a wild move. Whoever handed you the bluetooth speaker definitely regrets it."
- "Zero listening history, so there's nothing to work with. Did you sign in with a burner account just to test this?"

Return JSON matching the schema:
- "title": 2 to 4 plain, dry words labeling the taste (no buzzwords or dramatic adjectives). Examples: "sad commute playlist", "parking lot classics", "still in 2016"
- "roast": the roast text
- "level": 2 to 3 plain words grading how rough the taste is, never praising your own roast. Examples: "barely salvageable", "mildly rough", "aux revoked", "hopeless case", "actually fine"`;

function buildRoastPrompt(signals = {}) {
    const genres = cleanGenres(signals?.genres);
    const artistNames = Array.isArray(signals?.artistNames) ? signals.artistNames.filter(Boolean) : [];
    const trackNames = Array.isArray(signals?.trackNames) ? signals.trackNames.filter(Boolean) : [];
    const recentlyPlayed = Array.isArray(signals?.recentlyPlayed) ? signals.recentlyPlayed.filter(Boolean) : [];
    const popularityDesc = describePopularityPlain(getRealPopularity(signals));
    const vibeDesc = describeVibePlain(getRealVibe(signals));

    if (signals?.isEmptyAccount) {
        return 'This Spotify account has zero listening history. Give them a short, dry roast about having a completely blank account.';
    }

    const lines = [];
    if (artistNames.length > 0) {
        lines.push(`${signals?.isManual ? 'Artists entered' : 'Top artists (last 6 months)'}: ${artistNames.slice(0, 6).join(', ')}`);
    }
    if (trackNames.length > 0) {
        lines.push(`Top tracks (last 6 months): ${trackNames.slice(0, 6).join(', ')}`);
    }
    if (genres.length > 0) {
        lines.push(`Genres: ${genres.slice(0, 3).join(', ')}`);
    }
    if (recentlyPlayed.length > 0) {
        lines.push(`Recently played: ${recentlyPlayed.slice(0, 5).join(', ')}`);
    }
    if (popularityDesc) {
        lines.push(`Mainstream lean: ${popularityDesc}`);
    }
    if (vibeDesc) {
        lines.push(`Overall feel: ${vibeDesc}`);
    }

    const notes = [];
    if (signals?.isManual || (trackNames.length === 0 && recentlyPlayed.length === 0)) {
        notes.push('Only artist names were provided. Do not mention missing songs, recent plays, scores, or accuse them of hiding anything.');
    } else if (recentlyPlayed.length > 0) {
        notes.push('Only contrast recent plays with their 6-month favorites if there is an actual contrast.');
    }

    return [...lines, notes.join(' ')].filter(Boolean).join('\n');
}

export function generateOfflineRoast(signals = {}) {
    const genres = cleanGenres(signals?.genres);
    const artistNames = Array.isArray(signals?.artistNames) ? signals.artistNames.filter(Boolean) : [];
    const trackNames = Array.isArray(signals?.trackNames) ? signals.trackNames.filter(Boolean) : [];
    const recentlyPlayed = Array.isArray(signals?.recentlyPlayed) ? signals.recentlyPlayed.filter(Boolean) : [];
    const popularity = getRealPopularity(signals);
    const vibe = getRealVibe(signals);

    if (signals?.isEmptyAccount) {
        const emptyAccountRoasts = [
            "There's literally nothing in your listening history to make fun of. Did you just make this account five minutes ago?",
            "Zero plays on record. Either you listen strictly to podcasts or you logged in on a burner account.",
            "Spotify has nothing on you. Hard to roast somebody who apparently only listens to silence."
        ];
        return {
            title: pickRandom(["blank account", "zero plays", "empty history"]),
            roast: pickRandom(emptyAccountRoasts),
            level: "no data",
            isOffline: true
        };
    }

    const parts = [];
    let roastLevel = "mildly rough";

    if (artistNames.length >= 2) {
        const [first, second, third] = artistNames;
        parts.push(pickRandom([
            `${first} and ${second} sitting right next to each other tells me plenty.${third ? ` ${third} isn't helping your case either.` : ''}`,
            `You listen to ${first} like they're paying you, then sprinkle in ${second} to pretend there's range.`,
            `Having ${first} and ${second} in heavy rotation is a choice.${third ? ` Throwing ${third} in the mix just makes it funnier.` : ''}`
        ]));
    } else if (artistNames.length === 1) {
        parts.push(pickRandom([
            `Just ${artistNames[0]}? Branch out once in a while, it won't hurt.`,
            `Giving me only ${artistNames[0]} makes this pretty easy. One artist carrying your entire taste is rough.`
        ]));
    }

    if (genres.length > 0) {
        const topGenre = genres[0];
        const lowerGenre = topGenre.toLowerCase();
        const genreJokes = {
            pop: "Every hook in your library sounds like it plays in a grocery store while someone buys yogurt.",
            rap: "You definitely turn the bass up way past what your speakers can actually handle.",
            'hip hop': "Big bass, heavy rotation, and you probably explain every bar to whoever's stuck in the passenger seat.",
            indie: "Half the singers in your library sound like they're whispering into a tin can in the rain.",
            rock: "You still talk about guitar solos like the 90s ended yesterday.",
            metal: "Half your playlist sounds like someone kicked a drum kit down a flight of stairs.",
            edm: "Three minutes of waiting for a drop that sounds like a dial-up modem.",
            techno: "You'll happily listen to the same kick drum for nine minutes and call it a great night.",
            house: "Every track sounds like the last one with a slightly different hi-hat, and you're fine with that.",
            classical: "Either you're cramming for an exam or you're trying way too hard to look focused.",
            jazz: "You definitely nod along slightly off beat whenever the sax starts wandering.",
            'k-pop': "You care way more about comebacks and stream counts than anyone around you wants to hear about.",
            country: "Every song in here mentions a truck, a cold drink, or a highway.",
            'r&b': "Smooth keys and questionable 2am texting decisions.",
            shoegaze: "A wall of guitar noise so loud nobody can tell if the singer forgot the lyrics.",
            lofi: "Same muted piano loop since 2019, and somehow that assignment still isn't done."
        };
        const matched = Object.keys(genreJokes).find((k) => lowerGenre.includes(k));
        if (matched) {
            parts.push(genreJokes[matched]);
        } else {
            parts.push(`Leaning this hard on ${topGenre} takes commitment, I'll give you that.`);
        }
    }

    if (popularity !== null) {
        if (popularity >= 78) {
            parts.push("It's basically straight off the top charts with no surprises.");
            roastLevel = pickRandom(["aggressively safe", "top charts only", "zero surprises"]);
        } else if (popularity <= 35) {
            parts.push("If a track gets popular enough that your friends know it, you probably skip it.");
            roastLevel = pickRandom(["too obscure", "deep cut snob", "gatekeeper lean"]);
        }
    }

    if (vibe && parts.length < 3) {
        if (vibe.valence < 0.35 && vibe.energy < 0.4) {
            parts.push("Everything here is slow and miserable. Try one upbeat song this week.");
        } else if (vibe.valence < 0.35 && vibe.energy > 0.7) {
            parts.push("Loud and angry is a weird default mood for a Tuesday afternoon.");
        } else if (vibe.valence > 0.7 && vibe.energy > 0.7) {
            parts.push("This playlist has way too much cheerful energy for normal waking hours.");
        } else if (vibe.energy < 0.38) {
            parts.push("Half these tracks could put a room to sleep in ten minutes.");
        }
    }

    if (recentlyPlayed.length > 0 && parts.length < 3) {
        const { track, artist } = parseRecentEntry(recentlyPlayed[0]);
        if (track) {
            parts.push(pickRandom([
                `You've been running "${track}"${artist ? ` by ${artist}` : ''} lately like there aren't other songs on the app.`,
                `Seeing "${track}" at the top of your recent plays tells me everything about how this week is going.`
            ]));
        }
    } else if (trackNames.length > 0 && parts.length < 3) {
        parts.push(`Having "${trackNames[0]}" as your top track says plenty on its own.`);
    }

    if (parts.length === 0) {
        parts.push("Not much to go on here, which might actually be doing you a favor.");
    }

    const titles = [
        "aux privilege revoked",
        "shuffle button victim",
        "questionable rotation",
        "comfort playlist forever",
        "mixed signals queue",
        "late night replays"
    ];

    return {
        title: pickRandom(titles),
        roast: parts.slice(0, 3).join(' '),
        level: roastLevel,
        isOffline: true
    };
}

export async function generateAIRoast(signals = {}, customApiKey = null) {
    const apiKey = customApiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return generateOfflineRoast(signals);
    }

    const prompt = buildRoastPrompt(signals);

    try {
        const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent';
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
            },
            signal: AbortSignal.timeout(30000),
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: SYSTEM_INSTRUCTION }]
                },
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 1.0,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "OBJECT",
                        properties: {
                            title: { type: "STRING" },
                            roast: { type: "STRING" },
                            level: { type: "STRING" }
                        },
                        required: ["title", "roast", "level"]
                    }
                }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Gemini API Error Details:", errorText);
            throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (jsonText) {
            const result = JSON.parse(jsonText.trim());
            const roastText = typeof result?.roast === 'string' ? result.roast.trim() : '';
            if (!roastText) {
                throw new Error('Invalid roast field from Gemini');
            }
            const titleText = typeof result?.title === 'string' && result.title.trim() ? result.title.trim() : 'mystery listener';
            const levelText = typeof result?.level === 'string' && result.level.trim() ? result.level.trim() : 'unclassified';
            return {
                title: titleText,
                roast: roastText,
                level: levelText,
                isOffline: false
            };
        } else {
            throw new Error('Empty response from Gemini');
        }
    } catch (err) {
        console.error('AI Roasting failed, using offline fallback:', err);
        return generateOfflineRoast(signals);
    }
}
