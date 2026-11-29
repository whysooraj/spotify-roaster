// Helper to pick a random item from an array
function pickRandom(arr) {
    if (!arr || arr.length === 0) return '';
    return arr[Math.floor(Math.random() * arr.length)];
}

// Offline fallback roast generator
export function generateOfflineRoast(signals = {}) {
    const genres = Array.isArray(signals?.genres) ? signals.genres.filter(Boolean) : [];
    const artistNames = Array.isArray(signals?.artistNames) ? signals.artistNames.filter(Boolean) : [];
    const trackNames = Array.isArray(signals?.trackNames) ? signals.trackNames.filter(Boolean) : [];
    const recentlyPlayed = Array.isArray(signals?.recentlyPlayed) ? signals.recentlyPlayed.filter(Boolean) : [];
    const popularity = typeof signals?.popularity === 'number' ? signals.popularity : 50;
    const vibe = signals?.vibe || { valence: 0.5, energy: 0.5, danceability: 0.5 };

    if (signals?.isEmptyAccount) {
        const emptyAccountRoasts = [
            "You haven't listened to enough music for us to roast you. Go listen to something other than the voices in your head.",
            "Your listening history is as empty as your personality. Did you create this Spotify account five minutes ago just to feel included?",
            "Spotify has zero data on you. Either you are an undercover agent or you strictly consume white noise and microwave hums.",
            "Zero streams detected. The algorithm couldn't even find one bad habit to ridicule, which is ironically the most pathetic thing possible."
        ];
        return {
            title: pickRandom(["Ghost Account", "Digital Phantom", "Silence Connoisseur", "NPC In The Shadows"]),
            roast: pickRandom(emptyAccountRoasts),
            level: "NO DATA FOUND",
            isOffline: true
        };
    }

    let popularityRoast = "";
    let roastLevel = "MILDLY COOKED";
    if (popularity > 75) {
        const highPopOptions = [
            "Your taste is basic. Like, exceptionally basic. Your playlist is the human equivalent of a department store layout during Black Friday.",
            "You don't have music taste; you have whatever billboard charts forced down your throat this morning. You treat the Top 50 like gospel.",
            "You are the reason radio stations play the exact same six tracks every twenty minutes. An algorithmic parrot in human clothing.",
            "If beige paint had a Spotify profile, it would listen to your exact library. Completely sanitized, totally inoffensive, remarkably bland."
        ];
        popularityRoast = pickRandom(highPopOptions);
        roastLevel = pickRandom(["FULLY BAKED (BASIC)", "ALGORITHMIC DRONE", "CHART SLAVE", "CERTIFIED NPC"]);
    } else if (popularity < 40) {
        const lowPopOptions = [
            "Hipster alert. You actively skip tracks if they get more than 10,000 plays. You listen to music that sounds like a broken radiator just to feel superior.",
            "You treat music discovery like an archaeology dissertation. If anyone else has heard of the artist, you immediately denounce them as sellouts.",
            "Your library sounds like two trash cans falling down an escalator recorded on a cassette tape. Stop pretending this is 'avant-garde'.",
            "We get it, you own a vinyl player you never clean and drink cold brews with oat milk. Please talk about anything else at parties."
        ];
        popularityRoast = pickRandom(lowPopOptions);
        roastLevel = pickRandom(["PRETENTIOUS HIPSTER", "OBSCURE PRETENSION", "PITCHFORK VICTIM", "CONTRARIAN CASUALTY"]);
    } else {
        const midPopOptions = [
            "Your music taste has no identity. You are stuck in the middle, too scared to be basic but too lazy to find actual underground music.",
            "You exist in sonic purgatory: not cool enough to be eccentric, not shameless enough to openly bump radio anthems.",
            "Your library screams 'I shuffle random recommendation playlists and hope for the best.' Total commitment issues in musical form.",
            "Middle of the road mediocrity. If your music taste were a seasoning, it would be tap water at room temperature."
        ];
        popularityRoast = pickRandom(midPopOptions);
        roastLevel = pickRandom(["MEDIOCRE & BORING", "PURGATORY CASUAL", "SONIC LUKEWARM", "MIDDLE OF THE ROAD"]);
    }

    let genreRoast = "Your top genres are an indecisive chaotic trainwreck.";
    if (genres.length > 0) {
        const topGenre = genres[0];
        const genreJokes = {
            pop: [
                'Basic. You listen to whatever the algorithms spoon-feed you on TikTok. You probably describe your music taste as "anything except country."',
                'Every single chorus in your playlist feels engineered in a Swedish laboratory to make you buy overpriced skincare products.',
                'You treat pop hooks like emergency dopamine rations. We know you cry to three-chord synth breakdowns.'
            ],
            rap: [
                'You try way too hard to pass the aux, but deep down, everybody in the car wishes you would just let the playlist finish in silence.',
                'You posture in your car like you are dodging federal indictments when in reality you work a 9-to-5 spreadsheet desk job.',
                '808 bass boosted to the point of structural damage. Your speakers are begging for mercy.'
            ],
            'hip hop': [
                'Your personality is 80% bass booster and 20% pretending you understand complex street politics from suburban bedroom comfort.',
                'You quote lyricism like ancient proverbs while completely missing the point of every single verse.',
                'Heavy drums, aggressive ad-libs, and zero self-awareness.'
            ],
            indie: [
                'You think you are incredibly unique and underground, but your entire playlist is just standard background music for an overpriced coffee shop.',
                'Every vocalist in your library sounds like they have a cold and are whispering secrets into an old rotary phone.',
                'Your favorite aesthetic is looking sad in oversized corduroy jackets while brooding over nonexistent heartbreak.'
            ],
            rock: [
                'You live in the wrong decade. Let it go. The guitar solo ended in 1989 and it is never coming back.',
                'You tell everyone with ears that modern music has no soul while replaying the same four power chords for the 400th time.',
                'Leather jacket nostalgia and hearing loss: your defining personality pillars.'
            ],
            metal: [
                'You translate your emotional instability into blast beats. We get it, you are angry and the bass drums go brrr.',
                'Every song title in your rotation sounds like an autopsy report. Please try smiling once this year.',
                'You judge people based on whether they can decipher illegible band logos made of jagged twigs.'
            ],
            edm: [
                'Your ears must be permanently damaged by build-ups that lead to absolutely nothing. You think flashing neon lights count as a personality trait.',
                'Three minute builds for five seconds of screeching robotic synthesizers. Pure festival delirium.',
                'Your resting heart rate is probably synced to 128 BPM.'
            ],
            techno: [
                'You enjoy listening to a washing machine on spin cycle for 9 minutes straight in a pitch-black warehouse.',
                'Monotonous four-on-the-floor kicks that simulate claustrophobia and insomnia all at once.',
                'Wearing all black clothing and nodding slightly out of time is not spiritual enlightenment.'
            ],
            house: [
                'Four-on-the-floor kicks and recycled vocal chops from 1994. You refuse to admit every track sounds identical.',
                'You hold your cocktail glass up every time a high-pass filter sweeps through the bridge.'
            ],
            classical: [
                'You either study 16 hours a day or you are currently plotting a supervillain monologue in your bedroom.',
                'You close your eyes and pretend you understand counterpoint harmony while actually just avoiding modern lyrics.',
                'Listening to dead Europeans to feel intellectually superior to your group chat.'
            ],
            jazz: [
                'You love to nod your head out of sync to make people think you understand complex time signatures.',
                'You call discordant mistakes "creative improvisation" and charge people $25 to hear it in a basement.',
                'Endless noodling that never resolves into a coherent melody.'
            ],
            'k-pop': [
                'Stan Twitter is your primary residence. You spend more time voting on music show apps than actually listening to songs.',
                'Your dopamine is entirely dependent on lightsticks, dance practice videos, and color-coded photocards.',
                'Stream parties, photocards, and defending strangers on the internet with your life.'
            ],
            country: [
                'Your playlist is just a collection of songs about trucks, cheap beer, back roads, and a girl leaving. Very original.',
                'Southern drawls manufactured in Nashville recording studios for suburban dwellers with clean pickup trucks.',
                'Acoustic twang that romanticizes bad credit and questionable romantic decisions.'
            ],
            'r&b': [
                'Late night toxicity and voice notes set to smooth electric keys. You text your ex at 2:00 AM on a Tuesday without remorse.',
                'Velvet vocal runs hiding catastrophic emotional attachment styles.',
                'Your playlist is a shrine to situationships that never stood a chance.'
            ],
            shoegaze: [
                'Walls of distortion hiding the fact that nobody involved can actually sing on key.',
                'Staring at your sneakers while guitar pedals generate jet engine frequencies.'
            ],
            lofi: [
                'You have been "studying" to the same repeating drum loop since 2018. When does the exam take place?',
                'Rain sounds + vinyl crackle + muted piano chord = your entire emotional range.'
            ]
        };

        if (typeof topGenre === 'string') {
            const key = Object.keys(genreJokes).find(k => topGenre.toLowerCase().includes(k));
            if (key) {
                const jokes = genreJokes[key];
                const selectedJoke = Array.isArray(jokes) ? pickRandom(jokes) : jokes;
                genreRoast = `Your obsession with "${topGenre}" says a lot: ${selectedJoke}`;
            } else {
                const genericGenreRoasts = [
                    `Your top genre is "${topGenre}". It's a vibe, but mostly a warning sign to others.`,
                    `Your dedication to "${topGenre}" proves that Spotify algorithms will categorize literally anything to keep you hooked.`,
                    `Top genre "${topGenre}"? We hope your headphones have good noise cancellation so nobody nearby has to suffer.`
                ];
                genreRoast = pickRandom(genericGenreRoasts);
            }
        }
    }

    let vibeRoast = "";
    if (vibe) {
        const valence = typeof vibe.valence === 'number' ? vibe.valence : 0.5;
        const energy = typeof vibe.energy === 'number' ? vibe.energy : 0.5;
        const danceability = typeof vibe.danceability === 'number' ? vibe.danceability : 0.5;

        if (valence < 0.35 && energy < 0.40) {
            const depressiveOptions = [
                `With an average valence of ${Math.round(valence * 100)}% and subterranean energy (${Math.round(energy * 100)}%), who hurt you? Please look into therapy, or at least open a window for natural light.`,
                `Subterranean happiness and near-zero energy. Your playlist is an audio cry for help disguised as moody aesthetic curation.`,
                `Are you alive, or just decomposing peacefully to melancholic acoustic reverberations?`
            ];
            vibeRoast = pickRandom(depressiveOptions);
        } else if (valence < 0.35 && energy > 0.70) {
            const angryOptions = [
                `High energy (${Math.round(energy * 100)}%) combined with dismal valence (${Math.round(valence * 100)}%). You are essentially rage-cleaning or speeding on the highway while having an existential breakdown.`,
                `You weaponize adrenaline against your own sadness. Pure sonic turbulence with a side of emotional turbulence.`
            ];
            vibeRoast = pickRandom(angryOptions);
        } else if (valence > 0.70 && energy > 0.70) {
            const manicOptions = [
                `Your average valence is ${Math.round(valence * 100)}% with ${Math.round(energy * 100)}% energy. You are annoyingly happy and relentlessly hyper. It's exhausting to even glance at your queue.`,
                `Golden retriever energy cranked up to dangerous levels. Tone it down, nobody is this optimistic without chemical intervention.`
            ];
            vibeRoast = pickRandom(manicOptions);
        } else if (energy > 0.75) {
            const panicOptions = [
                `Your playlist energy is through the roof (${Math.round(energy * 100)}%). It feels like an acute panic attack set to a relentless beat.`,
                `Way too much caffeine in your musical bloodstream. Your heart must be beating like a jackhammer.`
            ];
            vibeRoast = pickRandom(panicOptions);
        } else if (energy < 0.38) {
            const sleepOptions = [
                `Your playlist energy is ${Math.round(energy * 100)}%. Are you in a medically induced coma, or just sleeping with your eyes open?`,
                `Flatlined vitals. If a doctor checked your music pulse, they'd start emergency chest compressions.`
            ];
            vibeRoast = pickRandom(sleepOptions);
        } else if (danceability > 0.75) {
            vibeRoast = `A danceability rating of ${Math.round(danceability * 100)}% means you refuse to sit still, probably dancing awkwardly in your kitchen at 2 AM like a TikTok extra.`;
        }
    }

    let artistRoast = "";
    if (artistNames.length > 0) {
        const topA = artistNames[0];
        const secondA = artistNames[1] || 'questionable choices';
        const thirdA = artistNames[2];

        const artistRoastTemplates = [
            `You spend way too much time listening to ${topA} and ${secondA}. Please expand your horizons beyond this echo chamber.`,
            `The chokehold ${topA} has on your psyche needs to be studied by neuroscientists. Throwing in ${secondA} doesn't make it diverse.`,
            `Your obsession with ${topA} is borderlining on a parasocial hostage situation.${thirdA ? ` Even ${thirdA} is embarrassed to be seen in the same library.` : ''}`,
            `If ${topA} saw your stream stats, they would probably file a restraining order.`
        ];
        artistRoast = pickRandom(artistRoastTemplates);
    }

    let recentRoast = "";
    if (recentlyPlayed.length > 0 && typeof recentlyPlayed[0] === 'string') {
        const recentTrack = recentlyPlayed[0].split(' by ')[0] || 'random loop';
        const recentArtist = recentlyPlayed[0].split(' by ')[1] || 'Unknown';
        const recentRoastTemplates = [
            `Lately, you've been looping "${recentTrack}"${recentArtist ? ` by ${recentArtist}` : ''}, meaning your current mood is just as questionable as your general taste.`,
            `Your recent loop of "${recentTrack}" proves you are going through something you refuse to discuss with actual human beings.`,
            `Spamming "${recentTrack}" on repeat lately? We hope whatever personal crisis provoked this gets resolved swiftly.`
        ];
        recentRoast = pickRandom(recentRoastTemplates);
    } else if (trackNames.length > 0) {
        const topTrack = trackNames[0];
        const trackTemplates = [
            `Your number one anthem is "${topTrack}". That alone tells us everything we need to know about your life trajectory.`,
            `Streaming "${topTrack}" on heavy rotation is a bold confession of questionable musical judgment.`
        ];
        recentRoast = pickRandom(trackTemplates);
    }

    const closers = [
        "Do yourself and your friends a favor: let someone else control the music.",
        "Keep the aux cord at a safe distance from your hands.",
        "Your headphones are doing society a genuine public service.",
        "May whoever is trapped in a car with you find peace and swift rescue.",
        "Delete your queue and take a walk outside in total silence."
    ];
    const finalCloser = pickRandom(closers);

    const roastParts = [popularityRoast, genreRoast, vibeRoast, artistRoast, recentRoast, finalCloser].filter(Boolean);
    const finalRoast = roastParts.join(' ');

    const titles = [
        "The AUX Cord Dictator",
        "TikTok Algorithmic NPC",
        "Pretentious Coffee Shop Dweller",
        "The Emotionally Fragile Listener",
        "Stuck in the High School Era",
        "The Chaotic Mashup of Regrets",
        "Suburban Rage Machine",
        "The Velvet Simp",
        "Sonic Hypocrite",
        "Manic Sunshine Enthusiast",
        "Distortion Sadboi",
        "Late-Night Spiral Architect"
    ];
    const randomTitle = pickRandom(titles);

    return {
        title: randomTitle,
        roast: finalRoast,
        level: roastLevel,
        isOffline: true
    };
}

export async function generateAIRoast(signals = {}, customApiKey = null) {
    const apiKey = customApiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) {
        // Return fallback if key not configured
        return generateOfflineRoast(signals);
    }

    const genres = Array.isArray(signals?.genres) ? signals.genres.filter(Boolean) : [];
    const artistNames = Array.isArray(signals?.artistNames) ? signals.artistNames.filter(Boolean) : [];
    const trackNames = Array.isArray(signals?.trackNames) ? signals.trackNames.filter(Boolean) : [];
    const recentlyPlayed = Array.isArray(signals?.recentlyPlayed) ? signals.recentlyPlayed.filter(Boolean) : [];
    const popularity = typeof signals?.popularity === 'number' ? signals.popularity : 50;
    const vibe = signals?.vibe || { valence: 0.5, energy: 0.5, danceability: 0.5 };

    const topArtistsStr = artistNames.slice(0, 6).join(', ') || 'Eclectic Artists';
    const topTracksStr = trackNames.slice(0, 6).join(', ') || 'Various Tracks';
    const topGenresStr = genres.slice(0, 3).join(', ') || 'Mixed';
    const recentlyPlayedStr = recentlyPlayed.length > 0 ? recentlyPlayed.slice(0, 5).join(', ') : 'None';

    const isEmpty = Boolean(signals?.isEmptyAccount);
    const prompt = `You are a brutal, witty, sarcastic AI stand-up comedian. 
Analyze the user's Spotify music taste and write a savage but funny roast of their personality and life choices.
Keep it strictly under 120 words. Format it as a single paragraph. Make it sound modern, using internet humor and slang, but very sharp.
${isEmpty ? `IMPORTANT: The user has literally no music history. Roast them for having an empty account, being a ghost, or not knowing how to use Spotify.` : `Contrast their general top habits with what they've been listening to recently to comment on their current mental state/mood.`}

Top Artists: ${topArtistsStr}
Top Tracks: ${topTracksStr}
Top Genres: ${topGenresStr}
Recently Played: ${recentlyPlayedStr}
Average Track Popularity (0-100, where 100 is billboard mainstream): ${popularity}
Audio Vibe Details:
- Happiness (valence) from 0 to 1: ${typeof vibe?.valence === 'number' ? vibe.valence.toFixed(2) : '0.50'}
- Energy from 0 to 1: ${typeof vibe?.energy === 'number' ? vibe.energy.toFixed(2) : '0.50'}
- Danceability from 0 to 1: ${typeof vibe?.danceability === 'number' ? vibe.danceability.toFixed(2) : '0.50'}

Provide your response in JSON format with these exact keys:
"title": a short witty title/label describing their taste (e.g. "TikTok Algorithmic NPC")
"roast": the brutal roast text (paragraph)
"level": a custom roast level label (e.g. "PRETENTIOUS HIPSTER", "EXTREMELY BASIC")

Response MUST be valid JSON. Begin JSON directly with { and end with }. Do not include markdown code block formatting in your response.`;

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    responseMimeType: "application/json"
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
            return {
                title: result.title || 'The Mystery Listener',
                roast: result.roast || 'Your taste defies all known musical classifications.',
                level: result.level || 'UNCLASSIFIED',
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
