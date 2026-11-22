'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { playBeep } from '@/lib/sound';
import ModernObsidianView, { calculateArchetype, calculateTasteScore } from '@/components/ModernObsidianView';

function VibeProgress({ label, value, minText, maxText }) {
    const barsCount = 10;
    const filledCount = Math.round(value * barsCount);
    const meterStr = `[${'█'.repeat(filledCount)}${'░'.repeat(barsCount - filledCount)}]`;

    return (
        <div className="flex flex-col gap-1 w-full text-xs">
            <div className="flex justify-between font-bold">
                <span className="uppercase">{label}</span>
                <span>{Math.round(value * 100)}%</span>
            </div>
            <div className="font-mono text-base tracking-widest">{meterStr}</div>
            <div className="flex justify-between text-[9px] uppercase font-bold tracking-wider opacity-85 mt-0.5">
                <span>{minText}</span>
                <span>{maxText}</span>
            </div>
        </div>
    );
}

export default function ShareClientView({ id, roastData }) {
    const [viewMode, setViewMode] = useState('modern');
    const [toast, setToast] = useState('');

    const showToastMessage = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3500);
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedMode = window.localStorage.getItem('roast_view_mode');
            if (savedMode === 'nokia' || savedMode === 'modern') {
                setViewMode(savedMode);
            }
        }
    }, []);

    const handleSwitchMode = (mode) => {
        setViewMode(mode);
        playBeep('click');
        if (typeof window !== 'undefined') {
            window.localStorage.setItem('roast_view_mode', mode);
        }
    };

    const handleShare = async () => {
        if (!roastData) return;
        playBeep('click');

        const shareUrl = `${window.location.origin}/share/${id}`;
        const title = `Spotify Roaster - ${roastData.spotify_user || 'Music Lover'} is "${roastData.title}"`;
        const text = `SpotifyRoaster judged my music taste and called me "${roastData.title}"!\n\n"${roastData.roast_text}"\n\nSee how cooked your taste is:`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: title,
                    text: text,
                    url: shareUrl,
                });
                return;
            } catch (err) {
                if (err.name !== 'AbortError') {
                    console.warn('Web Share failed, fallback to clipboard:', err);
                } else {
                    return;
                }
            }
        }

        if (navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(`${text}\n${shareUrl}`);
                showToastMessage('Roast link copied to clipboard!');
            } catch (err) {
                console.error('Failed to copy: ', err);
                prompt('Copy this link to share:', shareUrl);
            }
        } else {
            prompt('Copy this link to share:', shareUrl);
        }
    };

    const handleDownloadImage = () => {
        playBeep('click');
        const link = document.createElement('a');
        link.href = `/api/og/${id}?download=1`;
        link.download = `spotify-roast.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToastMessage('Downloading roast card...');
    };

    if (viewMode === 'modern') {
        return (
            <div className="min-h-screen bg-[#121212] text-[#f8f8f6] flex flex-col items-center justify-start p-3 sm:p-6 relative">
                <div className="relative z-10 w-full max-w-[860px] my-4 sm:my-8">
                    <ModernObsidianView
                        roastId={id}
                        roastData={roastData}
                        isOwner={false}
                        viewMode={viewMode}
                        onSwitchMode={handleSwitchMode}
                    />
                </div>
            </div>
        );
    }

    // Nokia 3310 Mode View
    const {
        spotify_user,
        user_avatar,
        signals = {},
        title,
        roast_text,
        level,
        is_premium_restricted,
    } = roastData;
    const { popularity = 50, genres = [], vibe } = signals;
    const { archetype, rarity, rarityClass } = calculateArchetype(signals);
    const tasteScore = calculateTasteScore(popularity, vibe);

    const filledScore = Math.round(tasteScore / 10);
    const scoreMeter = `[${'█'.repeat(filledScore)}${'░'.repeat(10 - filledScore)}]`;
    const filledPopularity = Math.round(popularity / 10);
    const popularityMeter = `[${'█'.repeat(filledPopularity)}${'░'.repeat(10 - filledPopularity)}]`;

    return (
        <div className="min-h-screen bg-[#1c2419] text-retro-dark flex flex-col items-center justify-start p-3 sm:p-6 relative select-none">
            <div className="fixed inset-0 pointer-events-none scanlines z-50 opacity-40" />
            <div className="relative z-10 w-full max-w-[860px] my-4 sm:my-8">
                {toast && (
                    <div className="fixed bottom-6 right-6 z-50 bg-[#050a01] text-[#7aa12c] border-2 border-[#7aa12c] px-4 py-2 font-pixel text-[9px] shadow-lg">
                        {toast}
                    </div>
                )}

                <div className="flex flex-col gap-6 relative select-none">
                    {/* View Switcher Header */}
                    <div className="flex items-center justify-between pb-2 border-b-2 border-retro-dark">
                        <Link
                            href="/"
                            onClick={() => playBeep('click')}
                            className="hover:underline flex items-center gap-1 text-retro-dark font-pixel text-[8px] font-bold"
                        >
                            ← ROASTER
                        </Link>

                        <div className="inline-flex p-0.5 bg-retro-dark/10 border-2 border-retro-dark font-pixel text-[8px]">
                            <button
                                type="button"
                                onClick={() => handleSwitchMode('modern')}
                                className="px-2 py-0.5 hover:bg-retro-dark hover:text-retro-green transition-colors font-sans font-bold"
                            >
                                OBSIDIAN
                            </button>
                            <button
                                type="button"
                                onClick={() => handleSwitchMode('nokia')}
                                className="px-2 py-0.5 bg-retro-dark text-retro-green font-bold"
                            >
                                NOKIA 3310
                            </button>
                        </div>
                    </div>

                    <main className="retro-screen pixel-grid rounded-lg p-6 sm:p-8 flex flex-col gap-6">
                        {/* Nokia Screen Status Bar */}
                        <div className="flex justify-between items-center text-[8px] sm:text-[10px] font-pixel border-b-3 border-retro-dark pb-2 mb-2 select-none">
                            <div className="flex items-center gap-1.5">
                                <span className="lg:hidden font-bold">📶▄▆█░</span>
                                <span className="hidden lg:inline">📶</span>
                                <span>GSM-900</span>
                            </div>
                            <span className="font-bold tracking-widest">SHARED ROAST</span>
                            <div className="flex items-center gap-1.5">
                                <span>91% LIFE</span>
                                <span className="lg:hidden font-bold">🔋[█████]</span>
                                <span className="hidden lg:inline">🔋</span>
                            </div>
                        </div>

                        {is_premium_restricted && (
                            <div className="border-3 border-retro-dark p-3 text-xs leading-normal bg-retro-dark/5 font-bold mb-2">
                                ⚠️ SPOTIFY API RESTRICTION: Free account detected. Standard charts loaded as fallback.
                            </div>
                        )}

                        {/* Profile Header */}
                        <div className="flex items-center justify-between border-b-3 border-retro-dark pb-4">
                            <div className="flex items-center gap-4">
                                {user_avatar ? (
                                    <img src={user_avatar} alt="Avatar" className="w-12 h-12 rounded-none border-3 border-retro-dark object-cover" />
                                ) : (
                                    <div className="w-12 h-12 border-3 border-retro-dark flex items-center justify-center font-heading text-3xl font-black retro-inverse">
                                        {spotify_user ? spotify_user[0].toUpperCase() : 'U'}
                                    </div>
                                )}
                                <div className="flex flex-col text-left">
                                    <span className="font-heading text-3xl font-normal leading-none uppercase">{spotify_user || 'Music Lover'}</span>
                                    <span className="text-[10px] uppercase font-pixel tracking-wide mt-1">
                                        TASTE STATUS: TRAGIC
                                    </span>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2 items-center">
                                <span className="bg-retro-dark text-retro-green font-pixel text-[9px] uppercase px-2 py-0.5 tracking-wider font-bold">
                                    💀 LEVEL: {level || 'MILDLY COOKED'}
                                </span>
                            </div>
                        </div>

                        {/* Visual Peaks sequence */}
                        <div className="flex flex-col gap-6">
                            {/* Visual Peak 1: IDENTITY CARD */}
                            <section className="border-3 border-retro-dark p-6 text-left bg-retro-green/10 flex flex-col gap-1.5">
                                <span className="bg-retro-dark text-retro-green font-pixel text-[8px] uppercase px-1.5 py-0.5 self-start tracking-wider font-bold">
                                    TASTE ARCHETYPE
                                </span>
                                <h2 className="font-heading text-4xl sm:text-5xl uppercase leading-none font-black mt-1">
                                    {archetype}
                                </h2>
                                <div className="flex gap-4 font-mono text-[9px] text-retro-dark/85 mt-2 uppercase font-black">
                                    <span>RARITY CLASS: {rarityClass}</span>
                                    <span>({rarity} OF USERS)</span>
                                </div>
                            </section>

                            {/* Visual Peak 2: TASTE SCORE */}
                            <section className="border-3 border-retro-dark p-6 text-center bg-retro-green/15 flex flex-col items-center gap-2">
                                <span className="bg-retro-dark text-retro-green font-pixel text-[8px] uppercase px-1.5 py-0.5 tracking-wider font-bold">
                                    TASTE SCORE
                                </span>
                                <div className="flex flex-col items-center mt-2.5">
                                    <span className="font-heading text-7xl sm:text-8xl leading-none font-black tracking-tighter">
                                        {tasteScore}
                                    </span>
                                    <span className="font-heading text-lg font-black text-retro-dark/50 leading-none">
                                        / 100
                                    </span>
                                </div>
                                <span className="font-mono text-sm tracking-widest mt-2">{scoreMeter}</span>
                            </section>

                            {/* Visual Peak 3: THE JUDGMENT */}
                            <section className="border-3 border-retro-dark flex flex-col bg-retro-dark text-retro-green font-mono select-none overflow-hidden mt-2">
                                <div className="bg-retro-dark text-retro-green px-4 py-2 flex justify-between items-center border-b-3 border-retro-dark font-pixel text-[8px] sm:text-[9px]">
                                    <span>┌ THE JUDGMENT ──────────────────────┐</span>
                                    <span>NOKIA V1.0</span>
                                </div>
                                
                                <div className="p-6 flex flex-col gap-4 text-left leading-relaxed text-xs sm:text-sm font-bold min-h-[220px]">
                                    <div className="text-[9px] opacity-75">
                                        &gt; ANALYSIS COMPLETE.<br />
                                        &gt; CROSS-REFERENCING MUSIC DATA...<br />
                                        &gt; LOADING HUMILIATION ENGINE...<br />
                                        &gt; RESULT:
                                    </div>
                                    
                                    <p className="text-retro-green text-sm sm:text-base tracking-wide border-t border-retro-green/20 pt-3 whitespace-pre-line leading-relaxed font-bold">
                                        "{roast_text}"
                                    </p>
                                </div>
                                <div className="bg-retro-dark py-1 text-[8px] font-pixel border-t-3 border-retro-dark text-center opacity-60">
                                    └────────────────────────────────────┘
                                </div>
                            </section>
                        </div>

                        {/* Actions (Download & Share in Nokia Mode) */}
                        <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
                            <button
                                type="button"
                                onClick={handleDownloadImage}
                                className="w-full sm:flex-1 bg-retro-dark text-retro-green border-3 border-retro-dark py-3 px-4 font-pixel text-[9px] uppercase hover:bg-retro-green hover:text-retro-dark transition-colors"
                            >
                                [1] DOWNLOAD ROAST CARD
                            </button>
                            <button
                                type="button"
                                onClick={handleShare}
                                className="w-full sm:flex-1 border-3 border-retro-dark py-3 px-4 font-pixel text-[9px] uppercase hover:bg-retro-dark hover:text-retro-green transition-colors"
                            >
                                [2] SHARE THIS ROAST
                            </button>
                        </div>

                        {/* CTA - Loud Button */}
                        <div className="flex flex-col items-center gap-4 mt-2 border-t-3 border-retro-dark pt-4">
                            <Link 
                                href="/"
                                className="retro-button-primary px-8 py-3.5 w-full sm:w-auto text-center"
                            >
                                🔥 GET YOUR MUSIC ROASTED
                            </Link>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
