'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ModernObsidianView from '@/components/ModernObsidianView';

function ResultsContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const roastId = searchParams.get('id');

    const [loading, setLoading] = useState(true);
    const [roastData, setRoastData] = useState(null);
    const [apiKey, setApiKey] = useState('');
    const [regenerating, setRegenerating] = useState(false);
    const [rerollError, setRerollError] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (!roastId) {
            router.push('/');
            return;
        }

        async function fetchRoast() {
            try {
                const res = await fetch(`/api/share/${encodeURIComponent(roastId)}`);
                if (!res.ok) {
                    throw new Error('Roast not found or server error');
                }
                const data = await res.json();
                setRoastData(data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError(err.message);
                setLoading(false);
            }
        }

        fetchRoast();
    }, [roastId, router]);

    const handleAIRoast = async () => {
        try {
            setRerollError('');
            setRegenerating(true);
            const payload = { id: roastId };
            if (apiKey.trim()) payload.gemini_key = apiKey.trim();

            const res = await fetch('/api/roast', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || 'Failed to regenerate roast');
            }

            const updatedData = await res.json();
            setRoastData(updatedData);
        } catch (err) {
            console.error(err);
            setRerollError(err.message || 'Could not regenerate roast');
        } finally {
            setRegenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-12 flex flex-col items-center justify-center min-h-[400px] gap-6 text-center">
                <div className="w-10 h-10 rounded-full border-2 border-[#1db954] border-t-transparent animate-spin"></div>
                <h2 className="text-lg font-bold tracking-tight text-white font-mono">
                    Loading roast...
                </h2>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-10 flex flex-col items-center justify-center text-center gap-6">
                <h2 className="text-2xl font-bold text-red-400">Could not load roast</h2>
                <p className="text-sm text-zinc-300 max-w-sm">{error}</p>
                <button
                    type="button"
                    onClick={() => router.push('/')}
                    className="px-6 py-2.5 bg-[#1db954] hover:bg-[#1ed760] text-black font-bold text-xs rounded-full uppercase transition-colors cursor-pointer"
                >
                    Back home
                </button>
            </div>
        );
    }

    return (
        <ModernObsidianView
            roastId={roastId}
            roastData={roastData}
            isOwner={Boolean(roastData?.is_owner)}
            apiKey={apiKey}
            setApiKey={setApiKey}
            onAIRoast={handleAIRoast}
            regenerating={regenerating}
            rerollError={rerollError}
        />
    );
}

export default function ResultsPage() {
    return (
        <div className="min-h-screen bg-[#121212] text-[#f8f8f6] flex flex-col items-center justify-start p-3 sm:p-6 relative">
            <div className="relative z-10 w-full max-w-[860px] my-4 sm:my-8">
                <Suspense fallback={
                    <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-12 flex flex-col items-center justify-center min-h-[400px] gap-6 text-center">
                        <div className="w-8 h-8 rounded-full border-2 border-[#1db954] border-t-transparent animate-spin"></div>
                        <h2 className="text-xl font-bold tracking-tight text-white">Loading roast...</h2>
                    </div>
                }>
                    <ResultsContent />
                </Suspense>
            </div>
        </div>
    );
}
