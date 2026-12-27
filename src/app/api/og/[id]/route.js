import { ImageResponse } from 'next/og';
import { getRoastById } from '@/lib/db';
import { calculateArchetype, cleanGenres, hasRealPopularity, truncateAtWord } from '@/lib/archetype';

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
        const genres = cleanGenres(signals?.genres);
        const topGenre = genres[0] || (signals?.isManual ? 'Manual entry' : 'Mixed');
        const showPopularity = hasRealPopularity(signals);
        const { archetype, tag } = calculateArchetype(signals);

        const safeRoastText = roast_text || 'Nothing much to work with here.';
        const truncatedRoast = truncateAtWord(safeRoastText, 240);

        const headers = {
            'Content-Type': 'image/png',
        };
        if (isDownload) {
            headers['Content-Disposition'] = 'attachment; filename="spotify-roast.png"';
        }

        return new ImageResponse(
            (
                <div
                    style={{
                        height: '100%',
                        width: '100%',
                        display: 'flex',
                        backgroundColor: '#121212',
                        padding: '44px',
                        color: '#f8f8f6',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            width: '100%',
                            height: '100%',
                            border: '2px solid #27272a',
                            borderRadius: '24px',
                            padding: '44px',
                            backgroundColor: '#181818',
                            justifyContent: 'space-between',
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                width: '100%',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                borderBottom: '1px solid #27272a',
                                paddingBottom: '20px',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div
                                    style={{
                                        width: '14px',
                                        height: '14px',
                                        borderRadius: '999px',
                                        backgroundColor: '#1db954',
                                        display: 'flex',
                                    }}
                                />
                                <span style={{ fontSize: '20px', fontWeight: 700, color: '#f8f8f6', letterSpacing: '0.06em' }}>
                                    SPOTIFY ROASTER
                                </span>
                            </div>
                            <span style={{ fontSize: '18px', color: '#a1a1aa' }}>
                                {spotify_user || 'Listener'}
                            </span>
                        </div>

                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                flexGrow: 1,
                                justifyContent: 'center',
                                gap: '20px',
                                padding: '24px 0',
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-end',
                                    gap: '24px',
                                }}
                            >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <span style={{ fontSize: '15px', color: '#1db954', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                        {title || tag}
                                    </span>
                                    <h2
                                        style={{
                                            fontSize: '46px',
                                            fontWeight: 800,
                                            color: '#f8f8f6',
                                            margin: 0,
                                            lineHeight: 1.05,
                                            letterSpacing: '-0.02em',
                                        }}
                                    >
                                        {archetype}
                                    </h2>
                                </div>
                                <span
                                    style={{
                                        fontSize: '16px',
                                        fontWeight: 700,
                                        color: '#d4d4d8',
                                        backgroundColor: '#242424',
                                        border: '1px solid #3f3f46',
                                        borderRadius: '999px',
                                        padding: '8px 18px',
                                        flexShrink: 0,
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {level || 'mildly rough'}
                                </span>
                            </div>

                            <div
                                style={{
                                    display: 'flex',
                                    fontSize: '26px',
                                    lineHeight: 1.45,
                                    color: '#f8f8f6',
                                    backgroundColor: '#121212',
                                    border: '1px solid #27272a',
                                    borderRadius: '16px',
                                    padding: '28px 32px',
                                }}
                            >
                                {truncatedRoast}
                            </div>
                        </div>

                        <div
                            style={{
                                display: 'flex',
                                width: '100%',
                                gap: '16px',
                                borderTop: '1px solid #27272a',
                                paddingTop: '20px',
                            }}
                        >
                            {showPopularity && (
                                <div
                                    style={{
                                        flex: 1,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        backgroundColor: '#121212',
                                        border: '1px solid #27272a',
                                        borderRadius: '12px',
                                        padding: '14px 20px',
                                        gap: '4px',
                                    }}
                                >
                                    <span style={{ display: 'flex', fontSize: '12px', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                        Mainstream
                                    </span>
                                    <span style={{ display: 'flex', fontSize: '26px', color: '#1db954', fontWeight: 800 }}>
                                        {signals.popularity}%
                                    </span>
                                </div>
                            )}

                            <div
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    backgroundColor: '#121212',
                                    border: '1px solid #27272a',
                                    borderRadius: '12px',
                                    padding: '14px 20px',
                                    gap: '4px',
                                }}
                            >
                                <span style={{ display: 'flex', fontSize: '12px', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                    Top genre
                                </span>
                                <span style={{ display: 'flex', fontSize: '24px', color: '#f8f8f6', fontWeight: 700, textTransform: 'capitalize' }}>
                                    {topGenre}
                                </span>
                            </div>

                            <div
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    backgroundColor: '#121212',
                                    border: '1px solid #27272a',
                                    borderRadius: '12px',
                                    padding: '14px 20px',
                                    gap: '4px',
                                }}
                            >
                                <span style={{ display: 'flex', fontSize: '12px', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                    Label
                                </span>
                                <span style={{ display: 'flex', fontSize: '24px', color: '#f8f8f6', fontWeight: 700 }}>
                                    {tag}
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
