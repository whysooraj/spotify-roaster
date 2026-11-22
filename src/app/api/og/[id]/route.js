import { ImageResponse } from 'next/og';
import { getRoastById } from '@/lib/db';

export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const roast = await getRoastById(id);

        if (!roast) {
            return new Response('Roast card not found', { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const isDownload = searchParams.get('download') === '1' || searchParams.get('download') === 'true';

        const { spotify_user, title, roast_text, level, signals } = roast;
        const { popularity = 50, genres = [], vibe } = signals || {};
        const topGenre = genres?.[0] || 'Eclectic';

        // Deterministic Archetype calculation matching pages
        let archetype = "CERTIFIED NPC";
        let rarityClass = "COMMON";
        const hasGenre = (g) => genres?.some(genre => genre?.toLowerCase?.().includes(g)) || false;

        if (hasGenre('k-pop')) {
            archetype = "STAN TWITTER ARMY";
            rarityClass = "MYTHIC OBSESSION";
        } else if (hasGenre('metal') || hasGenre('punk')) {
            archetype = "BOOMER ROCK DEFENDER";
            rarityClass = "VINTAGE CRINGE";
        } else if (hasGenre('techno') || hasGenre('house') || hasGenre('trance') || hasGenre('edm')) {
            archetype = "PERPETUAL RAVER";
            rarityClass = "NEON VIBE";
        } else if (hasGenre('classical') || hasGenre('orchestral') || hasGenre('soundtrack')) {
            archetype = "ORCHESTRAL VILLAIN";
            rarityClass = "LEGENDARY PLOTTER";
        } else if (hasGenre('jazz') || hasGenre('blues')) {
            archetype = "JAZZ APOLOGIST";
            rarityClass = "OFF-BEAT ELITIST";
        } else if (hasGenre('lofi') || hasGenre('chill')) {
            archetype = "STUDY VIBE PROCRUSTINATOR";
            rarityClass = "STUDY NPC";
        } else if (hasGenre('country') || hasGenre('bluegrass')) {
            archetype = "BOOT SCOOTIN' AUX DRIFTER";
            rarityClass = "COUNTRY COUSIN";
        } else if (hasGenre('rap') || hasGenre('hip hop') || hasGenre('trap')) {
            archetype = "AUX CORD DICTATOR";
            rarityClass = "BASS CHASER";
        } else if (popularity < 45) {
            archetype = "INDIE POSER";
            rarityClass = "LEGENDARY SHAME";
        } else if (vibe && vibe.energy > 0.75 && vibe.valence < 0.35) {
            archetype = "MUSICALLY FERAL";
            rarityClass = "MYTHIC DANGER";
        } else if (vibe && vibe.valence < 0.35 && vibe.energy < 0.35) {
            archetype = "EMOTIONAL SUPPORT DJ";
            rarityClass = "UNCOMMON VIBE";
        } else if (genres && genres.length > 1 && genres[0]?.includes('pop') && (genres[1]?.includes('metal') || genres[1]?.includes('rock'))) {
            archetype = "GENRE WHIPLASH";
            rarityClass = "RARE WHIPLASH";
        } else if (popularity > 82) {
            archetype = "ALGORITHM'S FAVORITE CHILD";
            rarityClass = "UNCOMMON POPULAR";
        } else {
            archetype = "UNCATEGORIZABLE";
            rarityClass = "SKEPTICAL NOISE";
        }

        // Clean truncated roast text for 1200x630 canvas
        const safeRoastText = roast_text || "Your taste in music defies all known classifications.";
        const maxChar = 240;
        const truncatedRoast = safeRoastText.length > maxChar 
            ? safeRoastText.slice(0, maxChar) + '...' 
            : safeRoastText;

        const headers = {
            'Content-Type': 'image/png',
        };
        if (isDownload) {
            headers['Content-Disposition'] = `attachment; filename="spotify-roast.png"`;
        }

        return new ImageResponse(
            (
                <div
                    style={{
                        height: '100%',
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#82bc23',
                        padding: '40px',
                        fontFamily: 'monospace',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            width: '100%',
                            height: '100%',
                            border: '10px solid #050a01',
                            padding: '36px',
                            backgroundColor: '#82bc23',
                            justifyContent: 'space-between',
                        }}
                    >
                        {/* Status bar */}
                        <div
                            style={{
                                display: 'flex',
                                width: '100%',
                                justifyContent: 'space-between',
                                borderBottom: '4px solid #050a01',
                                paddingBottom: '12px',
                                fontSize: '18px',
                                fontWeight: 'bold',
                                color: '#050a01',
                            }}
                        >
                            <span>⚡ SPOTIFY ROASTER // OFFICIAL DOSSIER</span>
                            <span>[🔋 91% BATTERY]</span>
                        </div>

                        {/* Middle body */}
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                flexGrow: 1,
                                justifyContent: 'center',
                                gap: '18px',
                                padding: '20px 0',
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#050a01', textTransform: 'uppercase' }}>
                                        SUBJECT: {spotify_user || 'MUSIC LOVER'}
                                    </span>
                                    <h2
                                        style={{
                                            fontSize: '44px',
                                            fontWeight: '900',
                                            color: '#050a01',
                                            margin: 0,
                                            textTransform: 'uppercase',
                                            lineHeight: 1.1,
                                        }}
                                    >
                                        {archetype}
                                    </h2>
                                </div>
                                <span
                                    style={{
                                        fontSize: '16px',
                                        fontWeight: '900',
                                        color: '#82bc23',
                                        backgroundColor: '#050a01',
                                        padding: '6px 16px',
                                        textTransform: 'uppercase',
                                    }}
                                >
                                    {rarityClass}
                                </span>
                            </div>

                            <div
                                style={{
                                    display: 'flex',
                                    fontSize: '22px',
                                    lineHeight: '1.45',
                                    color: '#050a01',
                                    fontWeight: 'bold',
                                    border: '4px solid #050a01',
                                    padding: '22px',
                                    backgroundColor: 'rgba(5, 10, 1, 0.05)',
                                }}
                            >
                                "{truncatedRoast}"
                            </div>
                        </div>

                        {/* Footer statistics */}
                        <div
                            style={{
                                display: 'flex',
                                width: '100%',
                                gap: '20px',
                                borderTop: '4px dashed #050a01',
                                paddingTop: '16px',
                            }}
                        >
                            <div
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    border: '4px solid #050a01',
                                    padding: '12px 16px',
                                }}
                            >
                                <span style={{ display: 'flex', fontSize: '12px', color: '#050a01', textTransform: 'uppercase', fontWeight: 'bold' }}>
                                    MAINSTREAM INDEX
                                </span>
                                <span style={{ display: 'flex', fontSize: '28px', color: '#050a01', fontWeight: '900', marginTop: '2px' }}>
                                    {popularity}% Popular
                                </span>
                            </div>
                            
                            <div
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    border: '4px solid #050a01',
                                    padding: '12px 16px',
                                }}
                            >
                                <span style={{ display: 'flex', fontSize: '12px', color: '#050a01', textTransform: 'uppercase', fontWeight: 'bold' }}>
                                    PRIMARY GENRE
                                </span>
                                <span style={{ display: 'flex', fontSize: '24px', color: '#050a01', fontWeight: '900', marginTop: '4px', textTransform: 'uppercase' }}>
                                    {topGenre}
                                </span>
                            </div>

                            <div
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    border: '4px solid #050a01',
                                    padding: '12px 16px',
                                }}
                            >
                                <span style={{ display: 'flex', fontSize: '12px', color: '#050a01', textTransform: 'uppercase', fontWeight: 'bold' }}>
                                    VERDICT
                                </span>
                                <span style={{ display: 'flex', fontSize: '24px', color: '#050a01', fontWeight: '900', marginTop: '4px', textTransform: 'uppercase' }}>
                                    {level || 'MILDLY COOKED'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            ),
            {
                width: 1200,
                height: 630,
                headers,
            }
        );
    } catch (error) {
        console.error('Error generating OG image:', error);
        return new Response('Failed to generate sharing image', { status: 500 });
    }
}
