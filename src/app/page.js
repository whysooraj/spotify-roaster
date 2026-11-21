'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { playBeep } from '@/lib/sound';

// 4 Interactive Sample Personas for the 5-second product preview
const SAMPLE_PERSONAS = [
    {
        id: 'basic-pop',
        tabLabel: "The Algorithm's Child",
        name: "sabrina_stan_24",
        displayName: "Sabrina Stanley",
        avatar: "S",
        mainstreamIndex: 96,
        archetype: "ALGORITHM'S FAVORITE CHILD",
        rarity: "COMMON // TOP 94% BASIC",
        roast: "You don't have a music taste, you have the Spotify Today's Top Hits playlist hooked up to an intravenous drip. You've never discovered an artist that wasn't already sponsored on your Instagram feed. If an algorithm told you to listen to a blender running on high speed, you'd add it to your Morning Vibes playlist within forty-eight hours.",
        offendingTracks: [
            { title: "Espresso", artist: "Sabrina Carpenter", plays: 842, note: "Soundtracking every iced coffee purchase since April" },
            { title: "Levitating", artist: "Dua Lipa", plays: 619, note: "Technically classified as cognitive Stockholm syndrome" },
            { title: "As It Was", artist: "Harry Styles", plays: 512, note: "Played at 7:30 AM while looking out the car window like a movie protagonist" },
        ],
        vibe: { energy: 88, acousticness: 14, obscurity: 4 }
    },
    {
        id: 'indie-snob',
        tabLabel: "The Vinyl Purist",
        name: "tote_bag_julian",
        displayName: "Julian (He/Him/Vinyl)",
        avatar: "J",
        mainstreamIndex: 18,
        archetype: "INDIE POSER // CORDUROY CASUALTY",
        rarity: "LEGENDARY SHAME // 4.2% FREQUENCY",
        roast: "Your favorite personality trait is sighing deeply in independent coffee shops hoping someone glances at your wired headphones and asks what you're listening to. We get it, you're emotionally unavailable, you own four identical canvas tote bags, and you tell everyone Spotify ruins the dynamic range of an acoustic guitar.",
        offendingTracks: [
            { title: "Motion Sickness", artist: "Phoebe Bridgers", plays: 724, note: "Soundtracking an imaginary heartbreak with someone on the subway" },
            { title: "In the Aeroplane Over the Sea", artist: "Neutral Milk Hotel", plays: 388, note: "Played exclusively to prove intellectual superiority" },
            { title: "Masterpiece", artist: "Big Thief", plays: 295, note: "Listened to while staring out rainy train windows" },
        ],
        vibe: { energy: 24, acousticness: 92, obscurity: 84 }
    },
    {
        id: 'aux-dictator',
        tabLabel: "The Aux Dictator",
        name: "kdot_scholar_99",
        displayName: "Marcus // Aux Sovereign",
        avatar: "M",
        mainstreamIndex: 52,
        archetype: "AUX CORD DICTATOR",
        rarity: "BASS CHASER // UNCOMPROMISING",
        roast: "You seize the aux cable at social gatherings like a tactical response unit clearing a perimeter, then immediately subject sixteen people who just wanted to dance to an eight-minute spoken-word jazz intro analyzing late-stage capitalism. You have paused three separate house parties to explain a sample flip.",
        offendingTracks: [
            { title: "Not Like Us", artist: "Kendrick Lamar", plays: 1042, note: "Played at least 4 times per pregame without permission" },
            { title: "Accordion", artist: "MF DOOM", plays: 460, note: "Used as an unsolicited masterclass in syllable rhyming" },
            { title: "FE!N", artist: "Travis Scott & Carti", plays: 780, note: "Blown speaker warranty claim pending" },
        ],
        vibe: { energy: 94, acousticness: 8, obscurity: 48 }
    },
    {
        id: 'sad-hours',
        tabLabel: "3 AM Sadgirl DJ",
        name: "ceiling_stargazer",
        displayName: "Elena (In Her Feelings)",
        avatar: "E",
        mainstreamIndex: 34,
        archetype: "EMOTIONAL SUPPORT DJ",
        rarity: "MYTHIC DANGER // RECOVERY NEEDED",
        roast: "If your Spotify listening history was presented to a licensed physician, they would prescribe thirty minutes of direct sunlight, twenty ounces of water, and an emergency intervention preventing you from staring at bedroom ceilings after midnight. Why are you crying to an acoustic clarinet at 2:15 PM on a Tuesday?",
        offendingTracks: [
            { title: "Fourth of July", artist: "Sufjan Stevens", plays: 630, note: "Clinical depression masquerading as an aesthetic" },
            { title: "Nobody", artist: "Mitski", plays: 540, note: "Solo dining room floor choreography accompaniment" },
            { title: "Skinny Love", artist: "Bon Iver", plays: 415, note: "Recorded in a cabin in Wisconsin, repeated in a suburb in Ohio" },
        ],
        vibe: { energy: 16, acousticness: 88, obscurity: 66 }
    }
];

// Presets for the manual Broke Aux
const MANUAL_PRESETS = [
    { label: "Roast My Indie Ex", artists: "Phoebe Bridgers, The Smiths, Mitski, Sufjan Stevens" },
    { label: "Roast The Gym Bro", artists: "Travis Scott, Yeat, Drake, Playboi Carti" },
    { label: "Roast My Dad", artists: "Pink Floyd, Led Zeppelin, Dire Straits, The Eagles" },
    { label: "Roast Pop Stans", artists: "Taylor Swift, Sabrina Carpenter, Gracie Abrams, Olivia Rodrigo" }
];

export default function LandingPage() {
    const router = useRouter();

    // Mode state: 'modern' (SSS-Tier Product Landing) vs 'nokia' (Retro 3310 Mode)
    const [viewMode, setViewMode] = useState('modern');

    // Broke aux & loading state
    const [manualArtists, setManualArtists] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('Connecting to Spotify...');

    // Interactive Sample Card persona state
    const [activePersonaIndex, setActivePersonaIndex] = useState(0);
    const persona = SAMPLE_PERSONAS[activePersonaIndex];

    // Sound and Retro settings
    const [soundMuted, setSoundMuted] = useState(false);
    const [activeNokiaTab, setActiveNokiaTab] = useState('spotify'); // 'spotify' | 'manual'
    const [showDevConfig, setShowDevConfig] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedSound = window.localStorage.getItem('sound_muted') === 'true';
            setSoundMuted(savedSound);

            const savedMode = window.localStorage.getItem('roast_view_mode');
            if (savedMode === 'nokia' || savedMode === 'modern') {
                setViewMode(savedMode);
            }
        }
    }, []);

    const toggleSound = () => {
        const nextState = !soundMuted;
        setSoundMuted(nextState);
        if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem('sound_muted', String(nextState));
        }
        if (!nextState) {
            playBeep('success');
        }
    };

    const handleSwitchMode = (mode) => {
        setViewMode(mode);
        playBeep('click');
        if (typeof window !== 'undefined' && window.localStorage) {
            window.localStorage.setItem('roast_view_mode', mode);
        }
    };

    // Keyboard support for Nokia mode
    useEffect(() => {
        if (viewMode !== 'nokia') return;

        const handleKeyDown = (e) => {
            if (document.activeElement && document.activeElement.tagName === 'INPUT') {
                return;
            }
            if (e.key === '1') {
                e.preventDefault();
                playBeep('success');
                if (activeNokiaTab === 'spotify') {
                    handleConnectSpotify();
                } else {
                    handleManualSubmit();
                }
            } else if (e.key === '2') {
                e.preventDefault();
                playBeep('click');
                setActiveNokiaTab((prev) => (prev === 'spotify' ? 'manual' : 'spotify'));
            } else if (e.key === '3') {
                e.preventDefault();
                playBeep('click');
                setShowDevConfig((prev) => !prev);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [viewMode, activeNokiaTab, manualArtists]);

    const handleConnectSpotify = () => {
        playBeep('success');
        setLoading(true);
        setLoadingMessage('Authorizing with Spotify...');
        window.location.href = '/api/auth/login';
    };

    const handleManualSubmit = async (e) => {
        if (e) e.preventDefault();
        if (!manualArtists.trim()) {
            playBeep('error');
            return;
        }

        playBeep('click');
        setLoading(true);
        setLoadingMessage('Diagnosing musical damage...');

        try {
            const res = await fetch('/api/roast', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    is_manual: true,
                    manual_artists: manualArtists,
                }),
            });

            const data = await res.json();
            if (data && data.id) {
                playBeep('success');
                router.push(`/results?id=${data.id}`);
            } else {
                playBeep('error');
                setLoading(false);
                alert(data?.error || 'Failed to generate roast');
            }
        } catch (err) {
            console.error('Manual roast error:', err);
            playBeep('error');
            setLoading(false);
            alert('Error creating roast. Please check your network.');
        }
    };

    const applyPreset = (presetText) => {
        playBeep('click');
        setManualArtists(presetText);
    };

    return (
        <div className="w-full flex flex-col min-h-screen">
            {/* Top Global Mode Navigation Strip */}
            <header className="sticky top-0 z-40 w-full bg-[#121212]/95 backdrop-blur-md border-b border-zinc-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    {/* Brand Identifier */}
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#181818] border border-zinc-700/80 flex items-center justify-center shrink-0 shadow-xs group cursor-pointer" onClick={() => playBeep('click')}>
                            {/* Vinyl Record Center Glyphs */}
                            <div className="w-5 h-5 rounded-full bg-[#1db954] flex items-center justify-center group-hover:scale-105 transition-transform">
                                <div className="w-2 h-2 rounded-full bg-[#121212]"></div>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-sm tracking-tight text-white flex items-center gap-2">
                                SPOTIFY ROASTER
                                <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-[#1db954]/10 text-[#1db954] border border-[#1db954]/25">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#1db954] animate-pulse"></span>
                                    2026 ENGINE
                                </span>
                            </span>
                            <span className="text-[11px] text-zinc-400 hidden sm:block font-mono">Algorithmic Aux Privilege Review</span>
                        </div>
                    </div>

                    {/* Central Mode Switcher Toggle (Modern Culture vs Nokia 3310) */}
                    <div className="inline-flex p-1 bg-[#181818] border border-zinc-800 rounded-full text-xs font-medium">
                        <button
                            type="button"
                            onClick={() => handleSwitchMode('modern')}
                            className={`px-3.5 py-1.5 rounded-full transition-all duration-150 flex items-center gap-1.5 ${
                                viewMode === 'modern'
                                    ? 'bg-[#1db954] text-black font-bold shadow-xs'
                                    : 'text-zinc-400 hover:text-white'
                            }`}
                        >
                            <span>Modern Culture</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => handleSwitchMode('nokia')}
                            className={`px-3.5 py-1.5 rounded-full transition-all duration-150 flex items-center gap-1.5 ${
                                viewMode === 'nokia'
                                    ? 'bg-[#7aa12c] text-[#050a01] font-bold shadow-xs font-mono'
                                    : 'text-zinc-400 hover:text-white font-mono'
                            }`}
                        >
                            <span>Nokia 3310</span>
                        </button>
                    </div>

                    {/* Right Action Group */}
                    <div className="flex items-center gap-2 sm:gap-3">
                        <button
                            type="button"
                            onClick={toggleSound}
                            title={soundMuted ? "Enable sound effects" : "Mute sound effects"}
                            className="p-2 text-zinc-400 hover:text-white hover:bg-[#1f1f1f] border border-zinc-800 rounded-lg text-xs font-mono transition-colors"
                        >
                            {soundMuted ? 'MUTE' : 'BEEP: ON'}
                        </button>

                        <a
                            href="https://github.com/whysooraj/spotify-roaster"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden md:inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white px-3 py-2 border border-zinc-800 rounded-lg transition-colors font-mono"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                            </svg>
                            <span>GitHub</span>
                        </a>

                        <button
                            type="button"
                            onClick={handleConnectSpotify}
                            className="bg-[#1db954] hover:bg-[#1ed760] text-black font-bold text-xs uppercase px-4 py-2 rounded-full transition-transform active:scale-95 shadow-xs flex items-center gap-1.5"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                            </svg>
                            <span>Connect</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Mode Banner notification if in Nokia Mode */}
            {viewMode === 'nokia' && (
                <div className="bg-[#1a2417] border-b border-[#2d3f27] px-4 py-2 text-center text-xs font-mono text-[#9dc490] flex items-center justify-center gap-3">
                    <span>📟 RETRO NOKIA 3310 MODE ACTIVE</span>
                    <button
                        onClick={() => handleSwitchMode('modern')}
                        className="underline font-bold text-[#ffaa00] hover:text-[#ffc14d]"
                    >
                        Switch back to Modern Culture UI
                    </button>
                </div>
            )}

            {/* MAIN CONTENT CONTAINER */}
            {viewMode === 'modern' ? (
                /* ========================================================================= */
                /* SSS-TIER MODERN MUSIC CULTURE PRODUCT LANDING PAGE                        */
                /* ========================================================================= */
                <main className="flex-1 flex flex-col">
                    {/* SECTION 1: HERO WITH VINYL & ALBUM COLLAGE */}
                    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-zinc-800">
                        {/* Subtle ambient lighting */}
                        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[#1db954]/10 rounded-full blur-[140px] pointer-events-none -z-10" />

                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                                
                                {/* Left Column: Copy & Actions */}
                                <div className="lg:col-span-7 flex flex-col items-start text-left">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold tracking-wider uppercase bg-zinc-800/80 border border-zinc-700 text-zinc-300 mb-6">
                                        <span className="w-2 h-2 rounded-full bg-[#1db954]"></span>
                                        SPOTIFY ROASTER 2026
                                    </div>

                                    {/* Headline (exact directive) */}
                                    <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.05] mb-6">
                                        Your music taste has some explaining to do.
                                    </h1>

                                    {/* Supporting Copy (exact directive) */}
                                    <p className="text-lg sm:text-xl text-zinc-300 max-w-2xl leading-relaxed mb-8">
                                        Connect Spotify. Let us inspect your listening habits. Get a brutally personal roast based on the music you actually play.
                                    </p>

                                    {/* CTA Row */}
                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mb-6">
                                        <button
                                            type="button"
                                            onClick={handleConnectSpotify}
                                            disabled={loading}
                                            className="inline-flex items-center justify-center gap-3 bg-[#1db954] hover:bg-[#1ed760] text-black font-extrabold text-base px-8 py-4 rounded-full shadow-[0_0_24px_rgba(29,185,84,0.35)] hover:shadow-[0_0_32px_rgba(29,185,84,0.5)] transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                                        >
                                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                                                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                                            </svg>
                                            <span>Connect Spotify</span>
                                        </button>

                                        <a
                                            href="#broke-aux"
                                            className="inline-flex items-center justify-center gap-2 bg-[#181818] hover:bg-[#222222] text-zinc-200 hover:text-white font-semibold text-sm px-6 py-4 rounded-full border border-zinc-700/80 transition-colors"
                                        >
                                            <span>Try Broke Aux (No Login)</span>
                                            <span className="text-zinc-500">↓</span>
                                        </a>
                                    </div>

                                    {/* Trust / Privacy Guarantees */}
                                    <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-zinc-400 font-mono">
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-[#1db954]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                            </svg>
                                            <span>Read-only Spotify scope</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-[#1db954]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                            </svg>
                                            <span>Zero playlists altered</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-[#1db954]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                            </svg>
                                            <span>Powered by Gemini AI</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Dynamic Album-Art Collage Visual */}
                                <div className="lg:col-span-5 relative">
                                    <div className="relative mx-auto max-w-[420px] lg:max-w-none">
                                        
                                        {/* Collage Grid */}
                                        <div className="grid grid-cols-2 gap-4">
                                            {/* Album 1: Charli xcx - BRAT */}
                                            <div className="group relative bg-[#8ace00] p-4 rounded-xl aspect-square flex flex-col justify-between shadow-lg transform -rotate-2 hover:rotate-0 transition-transform duration-300">
                                                <span className="font-mono text-2xl font-black text-black tracking-tighter">brat</span>
                                                <div className="bg-black/85 text-[#8ace00] font-mono text-[9px] font-bold p-1.5 rounded uppercase tracking-wider">
                                                    48 club remixes played in a 2011 Honda Civic
                                                </div>
                                            </div>

                                            {/* Album 2: Kendrick Lamar - DAMN. with sliding Vinyl */}
                                            <div className="group relative bg-[#991b1b] p-4 rounded-xl aspect-square flex flex-col justify-between shadow-lg transform rotate-3 hover:rotate-0 transition-transform duration-300 overflow-hidden">
                                                <div className="absolute -right-10 top-2 w-28 h-28 rounded-full vinyl-grooves border-2 border-zinc-700/60 shadow-xl group-hover:-right-6 transition-all duration-300">
                                                    <div className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-[#1db954]/80 flex items-center justify-center">
                                                        <div className="w-2.5 h-2.5 rounded-full bg-black"></div>
                                                    </div>
                                                </div>
                                                <span className="font-serif text-3xl font-black text-black tracking-tight">DAMN.</span>
                                                <div className="bg-black/90 text-white font-mono text-[9px] font-bold p-1.5 rounded uppercase tracking-wider relative z-10">
                                                    Quoted in LinkedIn captions with zero irony
                                                </div>
                                            </div>

                                            {/* Album 3: Radiohead - In Rainbows */}
                                            <div className="group relative bg-[#1e293b] border border-zinc-700 p-4 rounded-xl aspect-square flex flex-col justify-between shadow-lg transform rotate-1 hover:rotate-0 transition-transform duration-300">
                                                <div className="flex flex-col">
                                                    <span className="font-mono text-xs text-amber-400 font-bold tracking-widest">RADIOHEAD</span>
                                                    <span className="text-xl font-bold text-white tracking-tight">IN RAINBOWS</span>
                                                </div>
                                                <div className="bg-zinc-900/90 text-amber-300 font-mono text-[9px] font-bold p-1.5 rounded uppercase tracking-wider">
                                                    Scared of major keys & happy people
                                                </div>
                                            </div>

                                            {/* Album 4: Taylor Swift - folklore */}
                                            <div className="group relative bg-[#27272a] p-4 rounded-xl aspect-square flex flex-col justify-between shadow-lg transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                                                <span className="font-serif italic text-lg text-zinc-300">folklore</span>
                                                <div className="bg-black/90 text-zinc-300 font-mono text-[9px] font-bold p-1.5 rounded uppercase tracking-wider">
                                                    Owns one cardigan and calls it an era
                                                </div>
                                            </div>
                                        </div>

                                        {/* Floating Roast Badge Ribbon */}
                                        <div className="absolute -bottom-6 -left-4 sm:-left-6 bg-[#181818] border-2 border-[#1db954] text-white p-3.5 rounded-xl shadow-2xl flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-[#1db954] text-black font-black flex items-center justify-center text-sm font-mono shrink-0">
                                                94%
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-white tracking-tight">Average Humiliation Rating</span>
                                                <span className="text-[10px] text-zinc-400 font-mono">140,000+ listening sessions scanned</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </section>


                    {/* SECTION 2: INTERACTIVE SAMPLE ROAST CARD (5-SECOND VALUE UNDERSTANDING) */}
                    <section className="py-20 bg-[#161616] border-b border-zinc-800">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            
                            <div className="flex flex-col items-center text-center mb-12">
                                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1db954] mb-2">
                                    THE PRODUCT IN ACTION
                                </span>
                                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
                                    See what our AI does to unsuspecting listeners.
                                </h2>
                                <p className="text-zinc-400 max-w-xl text-sm sm:text-base">
                                    Switch personas below to preview the exact diagnostics, archetype rankings, and unforgiving roasts delivered to real victims.
                                </p>

                                {/* Persona Selector Tabs */}
                                <div className="mt-8 flex flex-wrap justify-center gap-2 p-1.5 bg-[#121212] border border-zinc-800 rounded-full">
                                    {SAMPLE_PERSONAS.map((p, idx) => (
                                        <button
                                            key={p.id}
                                            onClick={() => {
                                                playBeep('click');
                                                setActivePersonaIndex(idx);
                                            }}
                                            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                                                activePersonaIndex === idx
                                                    ? 'bg-[#1db954] text-black font-bold shadow-xs'
                                                    : 'text-zinc-400 hover:text-white'
                                            }`}
                                        >
                                            {p.tabLabel}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* The Interactive Dossier Card */}
                            <div className="max-w-4xl mx-auto bg-[#181818] border-2 border-zinc-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
                                
                                {/* Card Header */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-zinc-800 gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-2xl font-black text-[#1db954] font-mono shrink-0">
                                            {persona.avatar}
                                        </div>
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-2">
                                                <span className="font-extrabold text-lg text-white">{persona.displayName}</span>
                                                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700">
                                                    @{persona.name}
                                                </span>
                                            </div>
                                            <span className="text-xs font-mono text-zinc-400 mt-0.5">
                                                DIAGNOSTIC ARCHETYPE: <strong className="text-[#1db954]">{persona.archetype}</strong>
                                            </span>
                                        </div>
                                    </div>

                                    {/* Mainstream Meter Badge */}
                                    <div className="flex items-center gap-3 bg-[#121212] px-4 py-2.5 rounded-xl border border-zinc-800">
                                        <div className="flex flex-col text-right">
                                            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">Mainstream Index</span>
                                            <span className="text-lg font-black text-white font-mono">{persona.mainstreamIndex}%</span>
                                        </div>
                                        <div className="w-9 h-9 rounded-full border-2 border-[#1db954] flex items-center justify-center font-mono text-xs font-bold text-[#1db954]">
                                            {persona.mainstreamIndex > 70 ? 'NPC' : 'HIP'}
                                        </div>
                                    </div>
                                </div>

                                {/* Roast Quote Text */}
                                <div className="py-6 border-b border-zinc-800">
                                    <div className="flex items-start gap-3">
                                        <span className="text-3xl text-[#1db954] font-serif leading-none select-none">“</span>
                                        <p className="text-base sm:text-lg text-zinc-200 font-medium leading-relaxed italic">
                                            {persona.roast}
                                        </p>
                                    </div>
                                </div>

                                {/* Top Offending Tracks Grid */}
                                <div className="py-6 border-b border-zinc-800">
                                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 block mb-4">
                                        EVIDENCE FILE // TOP OFFENDING TRACKS
                                    </span>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        {persona.offendingTracks.map((tr, i) => (
                                            <div key={i} className="bg-[#121212] p-3.5 rounded-xl border border-zinc-800 flex flex-col justify-between">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-white truncate">{tr.title}</span>
                                                    <span className="text-[11px] text-[#1db954] truncate">{tr.artist}</span>
                                                </div>
                                                <div className="mt-3 pt-2 border-t border-zinc-800/80 flex flex-col gap-1">
                                                    <span className="text-[9px] font-mono text-zinc-500 font-bold">{tr.plays} REPEATS SCANNED</span>
                                                    <span className="text-[10px] text-zinc-400 leading-tight italic">{tr.note}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Vibe DNA Progress Bars */}
                                <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex justify-between text-xs font-mono">
                                            <span className="text-zinc-400">ENERGY / SEROTONIN</span>
                                            <span className="text-white font-bold">{persona.vibe.energy}%</span>
                                        </div>
                                        <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                                            <div className="h-full bg-[#1db954] rounded-full" style={{ width: `${persona.vibe.energy}%` }} />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex justify-between text-xs font-mono">
                                            <span className="text-zinc-400">ACOUSTIC DENSITY</span>
                                            <span className="text-white font-bold">{persona.vibe.acousticness}%</span>
                                        </div>
                                        <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                                            <div className="h-full bg-amber-400 rounded-full" style={{ width: `${persona.vibe.acousticness}%` }} />
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex justify-between text-xs font-mono">
                                            <span className="text-zinc-400">OBSCURITY FACTOR</span>
                                            <span className="text-white font-bold">{persona.vibe.obscurity}%</span>
                                        </div>
                                        <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                                            <div className="h-full bg-sky-400 rounded-full" style={{ width: `${persona.vibe.obscurity}%` }} />
                                        </div>
                                    </div>
                                </div>

                                {/* Bottom Action Strip */}
                                <div className="mt-8 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <span className="text-xs text-zinc-400 font-mono">
                                        Ready to find out what your library says about you?
                                    </span>
                                    <button
                                        onClick={handleConnectSpotify}
                                        className="w-full sm:w-auto bg-[#1db954] hover:bg-[#1ed760] text-black font-extrabold text-xs uppercase px-6 py-3 rounded-full transition-transform active:scale-95 shadow-xs flex items-center justify-center gap-2"
                                    >
                                        <span>Roast Your Own Taste Now</span>
                                        <span>→</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>


                    {/* SECTION 3: THE BROKE AUX MANUAL ROAST STATION */}
                    <section id="broke-aux" className="py-20 bg-[#121212] border-b border-zinc-800">
                        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                            
                            <div className="text-center mb-10">
                                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1db954] mb-2 block">
                                    ZERO LOGIN REQUIRED
                                </span>
                                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
                                    The Broke Aux Roaster
                                </h2>
                                <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto">
                                    No Spotify account? Or looking to roast your roommate, ex, or parents without their login? Paste 3 to 5 artists below.
                                </p>
                            </div>

                            <form onSubmit={handleManualSubmit} className="bg-[#181818] border-2 border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col gap-6">
                                
                                {/* Quick Preset Chips */}
                                <div className="flex flex-col gap-2">
                                    <span className="text-xs font-mono text-zinc-400 font-bold uppercase">Quick Sample Combos:</span>
                                    <div className="flex flex-wrap gap-2">
                                        {MANUAL_PRESETS.map((preset, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => applyPreset(preset.artists)}
                                                className="px-3 py-1.5 rounded-lg text-xs font-mono bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition-colors"
                                            >
                                                {preset.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Text Input Field */}
                                <div className="flex flex-col gap-2">
                                    <label htmlFor="manual-input" className="text-xs font-mono uppercase tracking-wider text-zinc-300 font-bold">
                                        Artists (Comma Separated):
                                    </label>
                                    <input
                                        id="manual-input"
                                        type="text"
                                        value={manualArtists}
                                        onChange={(e) => setManualArtists(e.target.value)}
                                        placeholder="e.g. Taylor Swift, Radiohead, Drake, Mitski, Yeat"
                                        className="w-full bg-[#121212] border-2 border-zinc-700 focus:border-[#1db954] rounded-xl px-4 py-3.5 text-white placeholder-zinc-500 font-mono text-sm focus:outline-none transition-colors"
                                    />
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={loading || !manualArtists.trim()}
                                    className="w-full bg-[#ffaa00] hover:bg-[#e69900] disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed text-black font-extrabold text-sm uppercase py-4 rounded-xl shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <span>{loadingMessage}</span>
                                    ) : (
                                        <>
                                            <span>Ignite Broke Aux Roast</span>
                                            <span>🔥</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </section>


                    {/* SECTION 4: HOW IT WORKS (3 UTILITARIAN STEPS) */}
                    <section className="py-20 bg-[#161616] border-b border-zinc-800">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            
                            <div className="text-center mb-16">
                                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1db954] mb-2 block">
                                    SYSTEM PIPELINE
                                </span>
                                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                                    How the Algorithmic Autopsy Works
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                
                                {/* Step 1 */}
                                <div className="bg-[#181818] border border-zinc-800 p-8 rounded-2xl flex flex-col justify-between">
                                    <div>
                                        <div className="w-10 h-10 rounded-lg bg-[#1db954]/10 border border-[#1db954]/30 text-[#1db954] font-mono font-bold flex items-center justify-center text-sm mb-6">
                                            01
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-3">Hand Over The Aux</h3>
                                        <p className="text-zinc-400 text-sm leading-relaxed">
                                            Authenticate via official read-only Spotify OAuth or input artist names directly. We pull top tracks, recently played items, and genre distributions.
                                        </p>
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-zinc-800 font-mono text-xs text-zinc-500">
                                        Scope: user-top-read
                                    </div>
                                </div>

                                {/* Step 2 */}
                                <div className="bg-[#181818] border border-zinc-800 p-8 rounded-2xl flex flex-col justify-between">
                                    <div>
                                        <div className="w-10 h-10 rounded-lg bg-[#1db954]/10 border border-[#1db954]/30 text-[#1db954] font-mono font-bold flex items-center justify-center text-sm mb-6">
                                            02
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-3">Algorithmic Autopsy</h3>
                                        <p className="text-zinc-400 text-sm leading-relaxed">
                                            Our model computes your audio valence (sadness factor), danceability, acoustic density, obscure artist ratios, and repeat song addictions.
                                        </p>
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-zinc-800 font-mono text-xs text-zinc-500">
                                        Latency: ~1.2s extraction
                                    </div>
                                </div>

                                {/* Step 3 */}
                                <div className="bg-[#181818] border border-zinc-800 p-8 rounded-2xl flex flex-col justify-between">
                                    <div>
                                        <div className="w-10 h-10 rounded-lg bg-[#1db954]/10 border border-[#1db954]/30 text-[#1db954] font-mono font-bold flex items-center justify-center text-sm mb-6">
                                            03
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-3">Face The Verdict</h3>
                                        <p className="text-zinc-400 text-sm leading-relaxed">
                                            Receive your certified listener archetype, mainstream NPC index, guilty pleasure evidence log, and an exportable roast card for Instagram or X.
                                        </p>
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-zinc-800 font-mono text-xs text-zinc-500">
                                        Output: Shareable dossier
                                    </div>
                                </div>

                            </div>
                        </div>
                    </section>


                    {/* SECTION 5: WHAT WE INSPECT (THE 4 SIGNALS) */}
                    <section className="py-20 bg-[#121212] border-b border-zinc-800">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
                                <div>
                                    <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1db954] mb-2 block">
                                        DIAGNOSTIC METRICS
                                    </span>
                                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                                        The Anatomy of a Roast
                                    </h2>
                                </div>
                                <p className="text-zinc-400 text-sm max-w-sm mt-3 sm:mt-0 font-mono">
                                    Four algorithmic signals we interrogate to construct your profile.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                
                                <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800 flex flex-col justify-between">
                                    <div>
                                        <span className="text-xs font-mono font-bold text-[#1db954] mb-3 block">01 // MAINSTREAM DEPENDENCY</span>
                                        <h4 className="text-base font-bold text-white mb-2">Billboard Addiction</h4>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            Measures whether your taste formed organically or was piped directly from supermarket sound systems.
                                        </p>
                                    </div>
                                    <span className="font-mono text-[10px] text-zinc-500 uppercase mt-4 block">Metric: Popularity Index</span>
                                </div>

                                <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800 flex flex-col justify-between">
                                    <div>
                                        <span className="text-xs font-mono font-bold text-amber-400 mb-3 block">02 // MELANCHOLY QUOTIENT</span>
                                        <h4 className="text-base font-bold text-white mb-2">Valence Depression</h4>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            Calculates how many hours per week you spend soundtracking existential dread in dark rooms.
                                        </p>
                                    </div>
                                    <span className="font-mono text-[10px] text-zinc-500 uppercase mt-4 block">Metric: Audio Valence</span>
                                </div>

                                <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800 flex flex-col justify-between">
                                    <div>
                                        <span className="text-xs font-mono font-bold text-sky-400 mb-3 block">03 // REPEAT PSYCHOSIS</span>
                                        <h4 className="text-base font-bold text-white mb-2">Loop Fixation</h4>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            Flags that one specific track you replayed 84 times in 3 days until all dopamine receptors were drained.
                                        </p>
                                    </div>
                                    <span className="font-mono text-[10px] text-zinc-500 uppercase mt-4 block">Metric: Frequency Delta</span>
                                </div>

                                <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800 flex flex-col justify-between">
                                    <div>
                                        <span className="text-xs font-mono font-bold text-rose-400 mb-3 block">04 // GENRE WHIPLASH</span>
                                        <h4 className="text-base font-bold text-white mb-2">Queue Bipolarity</h4>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            Tracks violent transitions like transitioning from bubblegum pop to midwestern screamo with no warning.
                                        </p>
                                    </div>
                                    <span className="font-mono text-[10px] text-zinc-500 uppercase mt-4 block">Metric: Variance Score</span>
                                </div>

                            </div>
                        </div>
                    </section>


                    {/* SECTION 6: NOKIA 3310 INTERACTIVE CALLOUT BANNER */}
                    <section className="py-16 bg-[#141b12] border-b border-[#2d3f27]">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-8 bg-[#1a2417] border-2 border-[#384e31] p-8 sm:p-10 rounded-2xl shadow-xl">
                                <div className="flex flex-col max-w-xl text-left">
                                    <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#7aa12c] uppercase mb-2">
                                        <span>📟 NOSTALGIA MODE</span>
                                    </div>
                                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#d2e8cb] tracking-tight mb-2 font-mono">
                                        Prefer the indestructible Nokia 3310 edition?
                                    </h3>
                                    <p className="text-sm text-[#8ca883] leading-relaxed font-mono">
                                        Experience the full roast through an authentic 2001 monochrome green LCD screen, monophonic chiptune beeps, GSM signal bars, and tactile numeric keypad shortcuts.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleSwitchMode('nokia')}
                                    className="bg-[#7aa12c] hover:bg-[#8bb633] text-[#050a01] font-mono font-extrabold text-sm uppercase px-8 py-4 rounded-xl border-3 border-[#050a01] shadow-[4px_4px_0px_0px_#050a01] active:translate-x-1 active:translate-y-1 transition-all shrink-0"
                                >
                                    SWITCH TO NOKIA MODE →
                                </button>
                            </div>
                        </div>
                    </section>


                    {/* SECTION 7: FAQ & DATA SAFETY */}
                    <section className="py-20 bg-[#121212]">
                        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                            
                            <div className="text-center mb-12">
                                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1db954] mb-2 block">
                                    TRANSPARENCY & FAQ
                                </span>
                                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                                    Questions & Data Pledge
                                </h2>
                            </div>

                            <div className="space-y-4">
                                <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800">
                                    <h4 className="text-base font-bold text-white mb-2">Can you see my passwords or modify my playlists?</h4>
                                    <p className="text-sm text-zinc-400 leading-relaxed">
                                        Never. We request only read-only access (<code className="text-[#1db954] bg-black px-1.5 py-0.5 rounded text-xs">user-top-read</code>) via Spotify's official OAuth flow. We cannot edit playlists, follow artists, or touch private profile data.
                                    </p>
                                </div>

                                <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800">
                                    <h4 className="text-base font-bold text-white mb-2">Will this actually hurt my feelings?</h4>
                                    <p className="text-sm text-zinc-400 leading-relaxed">
                                        Statistically, 94% of visitors experience mild to acute existential regret upon seeing their listening habits diagnosed. If you listen to Phoebe Bridgers at 2 PM on a Tuesday, prepare yourself.
                                    </p>
                                </div>

                                <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800">
                                    <h4 className="text-base font-bold text-white mb-2">How is the AI roast generated?</h4>
                                    <p className="text-sm text-zinc-400 leading-relaxed">
                                        We analyze your audio attributes (valence, danceability, energy, acousticness) and pass high-dimensional musical signals through a tuned Gemini prompt engine to craft a personalized takedown.
                                    </p>
                                </div>

                                <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800">
                                    <h4 className="text-base font-bold text-white mb-2">Is this open source?</h4>
                                    <p className="text-sm text-zinc-400 leading-relaxed">
                                        Yes! The entire application, roaster engine, and retro synthesizer are available on GitHub. Zero tracking cookies, zero advertising networks.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>
            ) : (
                /* ========================================================================= */
                /* RETRO NOKIA 3310 HANDHELD EMULATOR MODE                                   */
                /* ========================================================================= */
                <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 bg-[#0c110d] min-h-[calc(100vh-4rem)]">
                    
                    {/* Retro CRT Scanlines Overlay */}
                    <div className="fixed inset-0 pointer-events-none scanlines z-50 opacity-40" />

                    <div className="w-full max-w-[460px] bg-[#1a2318] border-4 border-[#2b3827] shadow-[0_20px_50px_rgba(0,0,0,0.8)] rounded-[28px] sm:rounded-[36px] p-3 sm:p-5 flex flex-col gap-3 my-4 select-none">
                        
                        {/* Top Speaker Earpiece & Branding */}
                        <div className="flex flex-col items-center gap-1.5 pt-1">
                            <div className="w-12 sm:w-16 h-1.5 bg-[#0e140d] rounded-full" />
                            <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.3em] text-[#73856e] font-black uppercase">
                                NOKIA 3310 • SPOTIFY
                            </span>
                        </div>

                        {/* LCD Screen Display Container */}
                        <div className="bg-[#7aa12c] p-2.5 sm:p-3.5 rounded-xl border-4 border-[#161d14] shadow-inner relative">
                            
                            <main className="retro-screen pixel-grid rounded-lg p-3 sm:p-4 flex flex-col gap-2">
                                
                                {/* Nokia Status Bar */}
                                <div className="flex justify-between items-center text-[8px] sm:text-[9px] font-pixel border-b-2 border-retro-dark pb-1.5 mb-1">
                                    <div className="flex items-center gap-1 font-bold">
                                        <span>📶▄▆█░</span>
                                        <span>GSM-900</span>
                                    </div>
                                    <span className="font-bold tracking-widest">
                                        {loading ? 'CONNECTING...' : 'STANDBY'}
                                    </span>
                                    <div className="flex items-center gap-1">
                                        <span>100%</span>
                                        <span>🔋[█████]</span>
                                    </div>
                                </div>

                                {/* Banner */}
                                <div className="text-center border-b-2 border-retro-dark pb-2 mb-2">
                                    <h1 className="font-heading text-4xl sm:text-5xl uppercase tracking-tighter leading-none text-retro-dark">
                                        SPOTI-ROASTER
                                    </h1>
                                    <p className="text-[8px] sm:text-[9px] font-pixel uppercase tracking-widest text-retro-dark mt-1">
                                        YOUR TASTE IS ON TRIAL
                                    </p>
                                </div>

                                {/* Mode Select Tabs */}
                                <div className="flex gap-1.5 mb-2">
                                    <button
                                        onClick={() => { playBeep('click'); setActiveNokiaTab('spotify'); }}
                                        className={`flex-1 py-1 text-[8px] font-pixel border-2 border-retro-dark transition-colors ${
                                            activeNokiaTab === 'spotify' ? 'bg-retro-dark text-retro-green font-bold' : 'bg-transparent text-retro-dark'
                                        }`}
                                    >
                                        [1] SPOTIFY OAUTH
                                    </button>
                                    <button
                                        onClick={() => { playBeep('click'); setActiveNokiaTab('manual'); }}
                                        className={`flex-1 py-1 text-[8px] font-pixel border-2 border-retro-dark transition-colors ${
                                            activeNokiaTab === 'manual' ? 'bg-retro-dark text-retro-green font-bold' : 'bg-transparent text-retro-dark'
                                        }`}
                                    >
                                        [2] BROKE AUX
                                    </button>
                                </div>

                                {activeNokiaTab === 'spotify' ? (
                                    <div className="flex flex-col gap-2.5">
                                        <div className="border border-retro-dark p-2 text-[9px] sm:text-[10px] font-bold leading-tight bg-retro-dark/5">
                                            WARNING: CONNECTING SPOTIFY GIVES OUR AI DIRECT ACCESS TO ALL YOUR GUILTY PLEASURES.
                                        </div>

                                        <button
                                            onClick={handleConnectSpotify}
                                            disabled={loading}
                                            className="retro-button-primary w-full py-2.5 sm:py-3 text-[10px] sm:text-[11px] font-pixel"
                                        >
                                            {loading ? 'ANALYZING...' : '⚡ CONNECT SPOTIFY'}
                                        </button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleManualSubmit} className="flex flex-col gap-2">
                                        <span className="text-[8px] font-pixel font-bold">TYPE TOP 3-5 ARTISTS:</span>
                                        <input
                                            type="text"
                                            value={manualArtists}
                                            onChange={(e) => setManualArtists(e.target.value)}
                                            placeholder="e.g. Taylor Swift, Radiohead, Drake"
                                            className="retro-input text-xs py-1.5 px-2 bg-retro-dark/5 placeholder-retro-dark/40"
                                        />
                                        <button
                                            type="submit"
                                            disabled={loading || !manualArtists.trim()}
                                            className="retro-button-primary w-full py-2 text-[9px] font-pixel mt-1"
                                        >
                                            {loading ? 'BURNING AUX...' : '🔥 ROAST ARTISTS'}
                                        </button>
                                    </form>
                                )}

                                {/* Dev Config Dropdown */}
                                <div className="mt-2 pt-2 border-t border-dashed border-retro-dark/40 flex justify-between items-center text-[7px] font-pixel">
                                    <button
                                        onClick={() => { playBeep('click'); setShowDevConfig(prev => !prev); }}
                                        className="hover:underline"
                                    >
                                        {showDevConfig ? '[-] HIDE CONFIG' : '[+] AUDIO CFG'}
                                    </button>
                                    <span>KEYBOARD: 1 / 2 / 3</span>
                                </div>

                                {showDevConfig && (
                                    <div className="p-2 border border-retro-dark bg-retro-dark/5 text-[8px] font-mono flex justify-between items-center">
                                        <span>CHIPTUNE AUDIO:</span>
                                        <button
                                            onClick={toggleSound}
                                            className="retro-button px-2 py-0.5 text-[7px]"
                                        >
                                            {soundMuted ? 'MUTED' : 'ENABLED'}
                                        </button>
                                    </div>
                                )}
                            </main>
                        </div>

                        {/* Physical Keypad */}
                        <div className="flex flex-col gap-2 pt-1 pb-2 px-2">
                            <div className="flex justify-between items-center px-4">
                                <button
                                    onClick={() => { playBeep('click'); setActiveNokiaTab(prev => prev === 'spotify' ? 'manual' : 'spotify'); }}
                                    className="bg-[#2a3627] hover:bg-[#344230] text-[#9bb095] text-[9px] font-pixel px-3 py-1.5 rounded-lg border-2 border-[#161d14] shadow active:translate-y-0.5"
                                >
                                    MODE
                                </button>
                                <div className="w-16 h-3 bg-[#131a12] rounded-full border border-[#2e3b2b]" />
                                <button
                                    onClick={() => handleSwitchMode('modern')}
                                    className="bg-[#2a3627] hover:bg-[#344230] text-[#ffaa00] text-[9px] font-pixel px-3 py-1.5 rounded-lg border-2 border-[#161d14] shadow active:translate-y-0.5"
                                >
                                    EXIT
                                </button>
                            </div>

                            <div className="grid grid-cols-3 gap-1.5 pt-1 max-w-[280px] mx-auto w-full">
                                <button
                                    onClick={() => {
                                        playBeep('success');
                                        if (activeNokiaTab === 'spotify') handleConnectSpotify();
                                        else handleManualSubmit();
                                    }}
                                    className="bg-[#232d20] hover:bg-[#2c3929] text-[#8fa289] font-pixel text-[10px] py-2 rounded-md border border-[#141b12] text-center active:translate-y-0.5 shadow"
                                >
                                    1 <span className="text-[7px] block opacity-60">START</span>
                                </button>
                                <button
                                    onClick={() => { playBeep('click'); setActiveNokiaTab(prev => prev === 'spotify' ? 'manual' : 'spotify'); }}
                                    className="bg-[#232d20] hover:bg-[#2c3929] text-[#8fa289] font-pixel text-[10px] py-2 rounded-md border border-[#141b12] text-center active:translate-y-0.5 shadow"
                                >
                                    2 <span className="text-[7px] block opacity-60">TAB</span>
                                </button>
                                <button
                                    onClick={() => { playBeep('click'); setShowDevConfig(prev => !prev); }}
                                    className="bg-[#232d20] hover:bg-[#2c3929] text-[#8fa289] font-pixel text-[10px] py-2 rounded-md border border-[#141b12] text-center active:translate-y-0.5 shadow"
                                >
                                    3 <span className="text-[7px] block opacity-60">CFG</span>
                                </button>
                            </div>
                        </div>

                    </div>
                </main>
            )}

            {/* Global Footer */}
            <footer className="w-full bg-[#0a0a0a] border-t border-zinc-800/80 py-12 text-zinc-400 text-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex flex-col items-center md:items-start gap-1">
                        <span className="font-bold text-white tracking-tight text-sm">SPOTIFY ROASTER</span>
                        <p className="text-zinc-500 text-[11px] font-mono">
                            Independent open-source culture project. Not affiliated with or endorsed by Spotify AB.
                        </p>
                    </div>

                    <div className="flex items-center gap-6 font-mono text-[11px]">
                        <button
                            onClick={() => handleSwitchMode(viewMode === 'modern' ? 'nokia' : 'modern')}
                            className="hover:text-white transition-colors underline"
                        >
                            Toggle {viewMode === 'modern' ? 'Nokia 3310 Mode' : 'Modern Culture Mode'}
                        </button>
                        <a
                            href="https://github.com/whysooraj/spotify-roaster"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white transition-colors"
                        >
                            Source Code
                        </a>
                        <span className="text-zinc-600">|</span>
                        <span className="text-zinc-500">© 2026 Spotify Roaster</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
