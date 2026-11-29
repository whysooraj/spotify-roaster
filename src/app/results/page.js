'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import ModernObsidianView from '@/components/ModernObsidianView';

function ResultsContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const roastId = searchParams.get('id');

    const [loading, setLoading] = useState(true);
    const [roastData, setRoastData] = useState(null);
    const [apiKey, setApiKey] = useState('');
    const [regenerating, setRegenerating] = useState(false);
    const [error, setError] = useState('');
    const [loadingStage, setLoadingStage] = useState(0);

    useEffect(() => {
        if (!roastId) {
            router.push('/');
            return;
        }

        async function fetchRoast() {
            try {
                const res = await fetch(`/api/share/${roastId}`);
                if (!res.ok) {
                    throw new Error('Roast not found or server error');
                }
                const data = await res.json();
                setRoastData(data);
                
                // Progressive reveal stages
                let stage = 0;
                const interval = setInterval(() => {
                    stage += 1;
                    setLoadingStage(stage);
                    if (stage >= 3) {
                        clearInterval(interval);
                        setLoading(false);
                    }
                }, 600);
            } catch (err) {
                console.error(err);
                setError(err.message);
                setLoading(false);
            }
        }

        fetchRoast();
    }, [roastId, router]);

    const handleAIRoast = async () => {
        if (!apiKey.trim()) {
            alert('Please enter a Gemini API Key.');
            return;
        }

        try {
            setRegenerating(true);
            const res = await fetch('/api/roast', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: roastId,
                    gemini_key: apiKey.trim()
                }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to regenerate roast');
            }

            const updatedData = await res.json();
            setRoastData(updatedData);
        } catch (err) {
            console.error(err);
            alert(err.message);
        } finally {
            setRegenerating(false);
        }
    };

    if (loading) {
        const stagesText = [
            "Connecting to Spotify listening history...",
            "Analyzing top artists and genre clusters...",
            "Measuring mainstream index and repetition loops...",
            "Generating personalized algorithmic roast..."
        ];

        return (
            <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-12 flex flex-col items-center justify-center min-h-[400px] gap-6 text-center">
                <div className="w-10 h-10 rounded-full border-2 border-[#1db954] border-t-transparent animate-spin"></div>
                <div className="flex flex-col gap-2">
                    <h2 className="text-lg font-bold tracking-tight text-white font-mono">
                        {stagesText[loadingStage] || "Analyzing listening history..."}
                    </h2>
                    <span className="text-xs text-zinc-400 font-mono">
                        Stage {loadingStage + 1} of 4
                    </span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-10 flex flex-col items-center justify-center text-center gap-6">
                <span className="text-4xl">⚠️</span>
                <h2 className="text-2xl font-bold uppercase text-red-400 font-mono">EXECUTION FAILED</h2>
                <p className="text-sm text-zinc-300 max-w-sm">{error}</p>
                <button 
                    onClick={() => router.push('/')} 
                    className="px-6 py-2.5 bg-[#1db954] hover:bg-[#1ed760] text-black font-bold text-xs rounded-full uppercase transition-colors"
                >
                    Go Back Home
                </button>
            </div>
        );
    }

    return (
        <ModernObsidianView
            roastId={roastId}
            roastData={roastData}
            isOwner={true}
            apiKey={apiKey}
            setApiKey={setApiKey}
            onAIRoast={handleAIRoast}
            regenerating={regenerating}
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
                        <h2 className="text-xl font-bold tracking-tight text-white">ANALYZING SPOTIFY HABITS...</h2>
                    </div>
                }>
                    <ResultsContent />
                </Suspense>
            </div>
        </div>
    );
}
