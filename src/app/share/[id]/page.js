import React from 'react';
import { getRoastById } from '@/lib/db';
import Link from 'next/link';
import ShareClientView from '@/components/ShareClientView';

export async function generateMetadata({ params }) {
    const { id } = await params;
    const roast = await getRoastById(id);
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    if (!roast) {
        return {
            title: 'Spotify Roaster - Roast Card Missing',
        };
    }

    return {
        title: `Spotify Roaster - ${roast.spotify_user || 'Music Lover'} is "${roast.title}"`,
        description: roast.roast_text,
        openGraph: {
            title: `Spotify Roaster - ${roast.spotify_user || 'Music Lover'} is "${roast.title}"`,
            description: roast.roast_text,
            type: 'music.playlist',
            images: [{
                url: `${baseUrl}/api/og/${id}`,
                width: 1200,
                height: 630,
                alt: roast.title
            }],
        },
        twitter: {
            card: 'summary_large_image',
            title: `Spotify Roaster - "${roast.title}"`,
            description: roast.roast_text,
            images: [`${baseUrl}/api/og/${id}`],
        }
    };
}

export default async function SharePage({ params }) {
    const { id } = await params;
    const roastData = await getRoastById(id);

    if (!roastData) {
        return (
            <div className="min-h-screen bg-[#121212] text-[#f8f8f6] flex flex-col items-center justify-center p-4">
                <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-10 flex flex-col items-center justify-center text-center gap-6 max-w-md">
                    <span className="text-4xl">⚠️</span>
                    <h2 className="text-2xl font-bold uppercase text-red-500">ROAST CARD MISSING</h2>
                    <p className="text-sm text-zinc-400">This roast card does not exist or has been deleted.</p>
                    <Link
                        href="/"
                        className="bg-[#1db954] hover:bg-[#1ed760] text-black font-bold text-xs uppercase px-6 py-3 rounded-full transition-colors"
                    >
                        CREATE YOUR OWN
                    </Link>
                </div>
            </div>
        );
    }

    return <ShareClientView id={id} roastData={roastData} />;
}

