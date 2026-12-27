'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

const SAMPLE_PERSONAS = [
    {
        id: 'chart-regular',
        tabLabel: 'Chart regular',
        name: 'sample_pop',
        displayName: 'Sabrina fan',
        avatar: 'S',
        mainstreamIndex: 92,
        archetype: 'Top Charts Regular',
        tag: 'Very mainstream',
        roast: 'Every track here is still in the top 50, which takes zero effort and somehow works out fine in a car with strangers. You put on Espresso right after Levitating and called it a morning.',
        sampleTracks: [
            { title: 'Espresso', artist: 'Sabrina Carpenter', label: 'Top track' },
            { title: 'Levitating', artist: 'Dua Lipa', label: 'Top track' },
            { title: 'As It Was', artist: 'Harry Styles', label: 'Recent play' },
        ],
        vibe: { energy: 78, valence: 74, mainstream: 92 },
    },
    {
        id: 'sad-indie',
        tabLabel: 'Sad indie',
        name: 'sample_indie',
        displayName: 'Indie listener',
        avatar: 'I',
        mainstreamIndex: 31,
        archetype: 'Deep Cut Digger',
        tag: 'Off-chart',
        roast: 'Phoebe Bridgers, Big Thief, and Neutral Milk Hotel back to back is a lot of quiet guitar for a Tuesday afternoon. You really do refuse to queue one loud chorus.',
        sampleTracks: [
            { title: 'Motion Sickness', artist: 'Phoebe Bridgers', label: 'Top track' },
            { title: 'Masterpiece', artist: 'Big Thief', label: 'Top track' },
            { title: 'In the Aeroplane Over the Sea', artist: 'Neutral Milk Hotel', label: 'Recent play' },
        ],
        vibe: { energy: 28, valence: 31, mainstream: 31 },
    },
    {
        id: 'heavy-bass',
        tabLabel: 'Heavy bass',
        name: 'sample_rap',
        displayName: 'Aux volunteer',
        avatar: 'A',
        mainstreamIndex: 61,
        archetype: 'Heavy Bass Rotation',
        tag: '808 heavy',
        roast: 'MF DOOM sitting next to FE!N is a funny split. Half your week is nodding to dense verses, the other half is blowing out someone else’s car door speakers.',
        sampleTracks: [
            { title: 'Accordion', artist: 'MF DOOM', label: 'Top track' },
            { title: 'FE!N', artist: 'Travis Scott', label: 'Top track' },
            { title: 'Not Like Us', artist: 'Kendrick Lamar', label: 'Recent play' },
        ],
        vibe: { energy: 86, valence: 49, mainstream: 61 },
    },
    {
        id: 'late-night',
        tabLabel: 'Late-night sad',
        name: 'sample_sad',
        displayName: 'Night listener',
        avatar: 'N',
        mainstreamIndex: 38,
        archetype: 'Quiet and Gloomy',
        tag: 'Low energy',
        roast: 'Sufjan Stevens straight into Mitski and Bon Iver sounds peaceful until you realize it is 2 PM and you still have errands to run.',
        sampleTracks: [
            { title: 'Fourth of July', artist: 'Sufjan Stevens', label: 'Top track' },
            { title: 'Nobody', artist: 'Mitski', label: 'Top track' },
            { title: 'Skinny Love', artist: 'Bon Iver', label: 'Recent play' },
        ],
        vibe: { energy: 22, valence: 24, mainstream: 38 },
    },
];

const MANUAL_PRESETS = [
    { label: 'Indie ex', artists: 'Phoebe Bridgers, The Smiths, Mitski, Sufjan Stevens' },
    { label: 'Gym queue', artists: 'Travis Scott, Yeat, Drake, Playboi Carti' },
    { label: 'Classic rock', artists: 'Pink Floyd, Led Zeppelin, Dire Straits, The Eagles' },
    { label: 'Pop rotation', artists: 'Taylor Swift, Sabrina Carpenter, Gracie Abrams, Olivia Rodrigo' },
];

export default function LandingPage() {
    const router = useRouter();
    const [manualArtists, setManualArtists] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('Connecting to Spotify...');
    const [manualError, setManualError] = useState('');
    const [activePersonaIndex, setActivePersonaIndex] = useState(0);

    const persona = SAMPLE_PERSONAS[activePersonaIndex];

    const handleConnectSpotify = () => {
        setLoading(true);
        setLoadingMessage('Redirecting to Spotify...');
        window.location.href = '/api/auth/login';
    };

    const handleManualSubmit = async (e) => {
        if (e) e.preventDefault();
        if (!manualArtists.trim()) return;

        setManualError('');
        setLoading(true);
        setLoadingMessage('Writing your roast...');

        try {
            const res = await fetch('/api/roast', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    is_manual: true,
                    manual_artists: manualArtists,
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (res.ok && data?.id) {
                router.push(`/results?id=${data.id}`);
            } else {
                setLoading(false);
                setManualError(data?.error || 'Could not generate roast.');
            }
        } catch (err) {
            console.error('Manual roast error:', err);
            setLoading(false);
            setManualError('Network error while generating roast.');
        }
    };

    return (
        <div className="w-full flex flex-col min-h-screen">
            <header className="sticky top-0 z-40 w-full bg-[#121212] border-b border-zinc-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#181818] border border-zinc-700/80 flex items-center justify-center shrink-0">
                            <div className="w-5 h-5 rounded-full bg-[#1db954] flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full bg-[#121212]"></div>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-sm tracking-tight text-white whitespace-nowrap">
                                SPOTIFY ROASTER
                            </span>
                            <span className="text-[11px] text-zinc-400 hidden sm:block font-mono">
                                Music taste roaster
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <a
                            href="https://github.com/whysooraj/spotify-roaster"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden md:inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white px-3 py-2 border border-zinc-800 rounded-lg transition-colors font-mono cursor-pointer"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                            </svg>
                            <span>GitHub</span>
                        </a>

                        <button
                            type="button"
                            onClick={handleConnectSpotify}
                            disabled={loading}
                            className="bg-[#1db954] hover:bg-[#1ed760] text-black font-bold text-xs uppercase px-4 py-2 rounded-full transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                            </svg>
                            <span>Connect</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 flex flex-col">
                <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-zinc-800">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                            <div className="lg:col-span-7 flex flex-col items-start text-left">
                                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.05] mb-6">
                                    Your music taste has some explaining to do.
                                </h1>

                                <p className="text-lg sm:text-xl text-zinc-300 max-w-2xl leading-relaxed mb-8">
                                    Connect Spotify or paste a few artists. We look at what you actually play and write a short, dry roast.
                                </p>

                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mb-6">
                                    <button
                                        type="button"
                                        onClick={handleConnectSpotify}
                                        disabled={loading}
                                        className="inline-flex items-center justify-center gap-3 bg-[#1db954] hover:bg-[#1ed760] text-black font-extrabold text-base px-8 py-4 rounded-full transition-colors cursor-pointer disabled:opacity-60"
                                    >
                                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                                        </svg>
                                        <span>Connect Spotify</span>
                                    </button>

                                    <a
                                        href="#broke-aux"
                                        className="inline-flex items-center justify-center gap-2 bg-[#181818] hover:bg-[#222222] text-zinc-200 hover:text-white font-semibold text-sm px-6 py-4 rounded-full border border-zinc-700/80 transition-colors cursor-pointer"
                                    >
                                        <span>Paste artists instead</span>
                                    </a>
                                </div>

                                <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-zinc-400 font-mono">
                                    <span>Read-only Spotify scopes</span>
                                    <span>No playlist changes</span>
                                    <span>Written with Gemini</span>
                                </div>
                            </div>

                            <div className="lg:col-span-5 relative">
                                <div className="relative mx-auto max-w-[420px] lg:max-w-none">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-[#8ace00] p-4 rounded-xl aspect-square flex flex-col justify-between transform -rotate-2 hover:rotate-0 transition-transform duration-300">
                                            <span className="font-mono text-2xl font-black text-black tracking-tighter">brat</span>
                                            <div className="bg-black/85 text-[#8ace00] font-mono text-[10px] font-bold p-1.5 rounded uppercase tracking-wider">
                                                Played loud in a parked Civic
                                            </div>
                                        </div>

                                        <div className="group relative bg-[#991b1b] p-4 rounded-xl aspect-square flex flex-col justify-between transform rotate-3 hover:rotate-0 transition-transform duration-300 overflow-hidden">
                                            <div className="absolute -right-10 top-2 w-28 h-28 rounded-full vinyl-grooves border-2 border-zinc-700/60 group-hover:-right-6 transition-all duration-300">
                                                <div className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-[#1db954]/80 flex items-center justify-center">
                                                    <div className="w-2.5 h-2.5 rounded-full bg-black"></div>
                                                </div>
                                            </div>
                                            <span className="font-serif text-3xl font-black text-white tracking-tight relative z-10">DAMN.</span>
                                            <div className="bg-black/90 text-white font-mono text-[10px] font-bold p-1.5 rounded uppercase tracking-wider relative z-10">
                                                Quoted in LinkedIn captions unironically
                                            </div>
                                        </div>

                                        <div className="bg-[#1e293b] border border-zinc-700 p-4 rounded-xl aspect-square flex flex-col justify-between transform rotate-1 hover:rotate-0 transition-transform duration-300">
                                            <div className="flex flex-col">
                                                <span className="font-mono text-xs text-amber-400 font-bold tracking-widest">RADIOHEAD</span>
                                                <span className="text-xl font-bold text-white tracking-tight">IN RAINBOWS</span>
                                            </div>
                                            <div className="bg-zinc-900/90 text-amber-300 font-mono text-[10px] font-bold p-1.5 rounded uppercase tracking-wider">
                                                Only feels safe in minor keys
                                            </div>
                                        </div>

                                        <div className="bg-[#27272a] p-4 rounded-xl aspect-square flex flex-col justify-between transform -rotate-3 hover:rotate-0 transition-transform duration-300">
                                            <span className="font-serif italic text-lg text-zinc-300">folklore</span>
                                            <div className="bg-black/90 text-zinc-300 font-mono text-[10px] font-bold p-1.5 rounded uppercase tracking-wider">
                                                Owns one cardigan and calls it an era
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="py-20 bg-[#161616] border-b border-zinc-800">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col items-center text-center mb-12">
                            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1db954] mb-2">
                                Sample output
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
                                What a roast looks like
                            </h2>
                            <p className="text-zinc-400 max-w-xl text-sm sm:text-base">
                                Written examples showing tone and layout across four different listening styles.
                            </p>

                            <div className="mt-8 flex flex-wrap justify-center gap-2 p-1.5 bg-[#121212] border border-zinc-800 rounded-full">
                                {SAMPLE_PERSONAS.map((p, idx) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => setActivePersonaIndex(idx)}
                                        className={`px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                                            activePersonaIndex === idx
                                                ? 'bg-[#1db954] text-black font-bold'
                                                : 'text-zinc-400 hover:text-white'
                                        }`}
                                    >
                                        {p.tabLabel}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="max-w-4xl mx-auto bg-[#181818] border border-zinc-700/80 rounded-2xl p-6 sm:p-8">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-zinc-800 gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-2xl font-black text-[#1db954] font-mono shrink-0">
                                        {persona.avatar}
                                    </div>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className="font-extrabold text-lg text-white">{persona.displayName}</span>
                                            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700">
                                                EXAMPLE
                                            </span>
                                        </div>
                                        <span className="text-xs font-mono text-zinc-400 mt-0.5">
                                            {persona.archetype} · {persona.tag}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 bg-[#121212] px-4 py-2.5 rounded-xl border border-zinc-800">
                                    <div className="flex flex-col text-right">
                                        <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold">Mainstream</span>
                                        <span className="text-lg font-black text-white font-mono tabular-nums">{persona.mainstreamIndex}%</span>
                                    </div>
                                </div>
                            </div>

                            <div className="py-6 border-b border-zinc-800">
                                <p className="text-base sm:text-lg text-zinc-200 font-medium leading-relaxed">
                                    {persona.roast}
                                </p>
                            </div>

                            <div className="py-6 border-b border-zinc-800">
                                <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 block mb-4">
                                    Sample tracks
                                </span>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {persona.sampleTracks.map((tr, i) => (
                                        <div key={i} className="bg-[#121212] p-3.5 rounded-xl border border-zinc-800 flex flex-col justify-between gap-2">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-white truncate">{tr.title}</span>
                                                <span className="text-[11px] text-[#1db954] truncate">{tr.artist}</span>
                                            </div>
                                            <span className="text-[10px] font-mono text-zinc-500 uppercase">{tr.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex justify-between text-xs font-mono">
                                        <span className="text-zinc-400">ENERGY</span>
                                        <span className="text-white font-bold tabular-nums">{persona.vibe.energy}%</span>
                                    </div>
                                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-[#1db954] rounded-full" style={{ width: `${persona.vibe.energy}%` }} />
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <div className="flex justify-between text-xs font-mono">
                                        <span className="text-zinc-400">VALENCE</span>
                                        <span className="text-white font-bold tabular-nums">{persona.vibe.valence}%</span>
                                    </div>
                                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-amber-400 rounded-full" style={{ width: `${persona.vibe.valence}%` }} />
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <div className="flex justify-between text-xs font-mono">
                                        <span className="text-zinc-400">MAINSTREAM</span>
                                        <span className="text-white font-bold tabular-nums">{persona.vibe.mainstream}%</span>
                                    </div>
                                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-zinc-300 rounded-full" style={{ width: `${persona.vibe.mainstream}%` }} />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                                <span className="text-xs text-zinc-400 font-mono">
                                    Connect your account to get one from your own history.
                                </span>
                                <button
                                    type="button"
                                    onClick={handleConnectSpotify}
                                    disabled={loading}
                                    className="w-full sm:w-auto bg-[#1db954] hover:bg-[#1ed760] text-black font-extrabold text-xs uppercase px-6 py-3 rounded-full transition-colors cursor-pointer disabled:opacity-60"
                                >
                                    Connect Spotify
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="broke-aux" className="py-20 bg-[#121212] border-b border-zinc-800">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-10">
                            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1db954] mb-2 block">
                                No login needed
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
                                Broke Aux mode
                            </h2>
                            <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto">
                                Skip Spotify login and paste 3 to 5 artists separated by commas. Works for your own list or a friend’s.
                            </p>
                        </div>

                        <form onSubmit={handleManualSubmit} className="bg-[#181818] border border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
                            <div className="flex flex-col gap-2">
                                <span className="text-xs font-mono text-zinc-400 font-bold uppercase">Presets</span>
                                <div className="flex flex-wrap gap-2">
                                    {MANUAL_PRESETS.map((preset) => (
                                        <button
                                            key={preset.label}
                                            type="button"
                                            onClick={() => setManualArtists(preset.artists)}
                                            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition-colors cursor-pointer"
                                        >
                                            {preset.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="manual-input" className="text-xs font-mono uppercase tracking-wider text-zinc-300 font-bold">
                                    Artists (comma separated)
                                </label>
                                <input
                                    id="manual-input"
                                    type="text"
                                    value={manualArtists}
                                    onChange={(e) => setManualArtists(e.target.value)}
                                    placeholder="e.g. Taylor Swift, Radiohead, Drake, Mitski"
                                    className="w-full bg-[#121212] border border-zinc-700 focus:border-[#1db954] rounded-xl px-4 py-3.5 text-white placeholder-zinc-500 font-mono text-sm focus:outline-none transition-colors"
                                />
                            </div>

                            {manualError && (
                                <p role="alert" className="text-xs text-red-400 font-mono">
                                    {manualError}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={loading || !manualArtists.trim()}
                                className="w-full bg-[#ffaa00] hover:bg-[#e69900] disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-black font-extrabold text-sm uppercase py-4 rounded-xl transition-colors cursor-pointer"
                            >
                                {loading ? loadingMessage : 'Roast these artists'}
                            </button>
                        </form>
                    </div>
                </section>

                <section className="py-20 bg-[#161616] border-b border-zinc-800">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                                How it works
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="bg-[#181818] border border-zinc-800 p-8 rounded-2xl flex flex-col justify-between">
                                <div>
                                    <div className="w-10 h-10 rounded-lg bg-[#1db954]/10 border border-[#1db954]/30 text-[#1db954] font-mono font-bold flex items-center justify-center text-sm mb-6">
                                        01
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3">Connect or paste artists</h3>
                                    <p className="text-zinc-400 text-sm leading-relaxed">
                                        Sign in with read-only Spotify OAuth, or skip login and type artist names directly.
                                    </p>
                                </div>
                                <div className="mt-6 pt-4 border-t border-zinc-800 font-mono text-xs text-zinc-500">
                                    user-top-read, user-read-recently-played
                                </div>
                            </div>

                            <div className="bg-[#181818] border border-zinc-800 p-8 rounded-2xl flex flex-col justify-between">
                                <div>
                                    <div className="w-10 h-10 rounded-lg bg-[#1db954]/10 border border-[#1db954]/30 text-[#1db954] font-mono font-bold flex items-center justify-center text-sm mb-6">
                                        02
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3">Pull the real signals</h3>
                                    <p className="text-zinc-400 text-sm leading-relaxed">
                                        We fetch your top artists and tracks from the last 6 months, recently played songs, genres, popularity, and audio features when Spotify returns them.
                                    </p>
                                </div>
                                <div className="mt-6 pt-4 border-t border-zinc-800 font-mono text-xs text-zinc-500">
                                    No fabricated stats in manual mode
                                </div>
                            </div>

                            <div className="bg-[#181818] border border-zinc-800 p-8 rounded-2xl flex flex-col justify-between">
                                <div>
                                    <div className="w-10 h-10 rounded-lg bg-[#1db954]/10 border border-[#1db954]/30 text-[#1db954] font-mono font-bold flex items-center justify-center text-sm mb-6">
                                        03
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-3">Read and share</h3>
                                    <p className="text-zinc-400 text-sm leading-relaxed">
                                        Get a short roast, a shareable link, and a downloadable PNG card. Re-roll whenever you want another angle.
                                    </p>
                                </div>
                                <div className="mt-6 pt-4 border-t border-zinc-800 font-mono text-xs text-zinc-500">
                                    1200x630 PNG export
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="py-20 bg-[#121212] border-b border-zinc-800">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                                What we actually look at
                            </h2>
                            <p className="text-zinc-400 text-sm max-w-sm font-mono">
                                Four signals read from the Spotify API.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800 flex flex-col justify-between gap-4">
                                <div>
                                    <span className="text-xs font-mono font-bold text-[#1db954] mb-3 block">01</span>
                                    <h4 className="text-base font-bold text-white mb-2">Popularity</h4>
                                    <p className="text-xs text-zinc-400 leading-relaxed">
                                        Average Spotify popularity across your top tracks, from deep cuts to top charts.
                                    </p>
                                </div>
                            </div>

                            <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800 flex flex-col justify-between gap-4">
                                <div>
                                    <span className="text-xs font-mono font-bold text-amber-400 mb-3 block">02</span>
                                    <h4 className="text-base font-bold text-white mb-2">Valence &amp; energy</h4>
                                    <p className="text-xs text-zinc-400 leading-relaxed">
                                        Shown only when Spotify returns audio features for your account. Omitted if unavailable.
                                    </p>
                                </div>
                            </div>

                            <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800 flex flex-col justify-between gap-4">
                                <div>
                                    <span className="text-xs font-mono font-bold text-sky-400 mb-3 block">03</span>
                                    <h4 className="text-base font-bold text-white mb-2">Recent vs. 6-month top</h4>
                                    <p className="text-xs text-zinc-400 leading-relaxed">
                                        Compares what you played lately with your medium-term favorites when there is a contrast.
                                    </p>
                                </div>
                            </div>

                            <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800 flex flex-col justify-between gap-4">
                                <div>
                                    <span className="text-xs font-mono font-bold text-rose-400 mb-3 block">04</span>
                                    <h4 className="text-base font-bold text-white mb-2">Genres</h4>
                                    <p className="text-xs text-zinc-400 leading-relaxed">
                                        Tallied directly from the genre tags attached to your top artists.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="py-20 bg-[#121212]">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                                FAQ
                            </h2>
                        </div>

                        <div className="space-y-4">
                            <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800">
                                <h4 className="text-base font-bold text-white mb-2">Can you see my password or edit my playlists?</h4>
                                <p className="text-sm text-zinc-400 leading-relaxed">
                                    No. OAuth only requests read-only scopes (<code className="text-[#1db954] bg-black px-1.5 py-0.5 rounded text-xs">user-top-read</code>, <code className="text-[#1db954] bg-black px-1.5 py-0.5 rounded text-xs">user-read-recently-played</code>, <code className="text-[#1db954] bg-black px-1.5 py-0.5 rounded text-xs">user-read-private</code>). Nothing can be edited or followed.
                                </p>
                            </div>

                            <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800">
                                <h4 className="text-base font-bold text-white mb-2">How is the roast written?</h4>
                                <p className="text-sm text-zinc-400 leading-relaxed">
                                    We pass your top artists, tracks, genres, recent plays, and popularity (plus mood and energy if Spotify returns audio features) to Gemini to write a short roast. If no Gemini key is configured or the request fails, an offline fallback runs instead.
                                </p>
                            </div>

                            <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800">
                                <h4 className="text-base font-bold text-white mb-2">Why does manual mode hide mood and mainstream scores?</h4>
                                <p className="text-sm text-zinc-400 leading-relaxed">
                                    Because you only entered artist names. Rather than inventing placeholder numbers, the roast and results page only use what you actually gave us.
                                </p>
                            </div>

                            <div className="p-6 bg-[#181818] rounded-xl border border-zinc-800">
                                <h4 className="text-base font-bold text-white mb-2">Is the source public?</h4>
                                <p className="text-sm text-zinc-400 leading-relaxed">
                                    Yes, the whole app is on GitHub under the MIT license.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="w-full bg-[#0a0a0a] border-t border-zinc-800/80 py-12 text-zinc-400 text-xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex flex-col items-center md:items-start gap-1">
                        <span className="font-bold text-white tracking-tight text-sm">SPOTIFY ROASTER</span>
                        <p className="text-zinc-500 text-[11px] font-mono">
                            Open-source project. Not affiliated with or endorsed by Spotify AB.
                        </p>
                    </div>

                    <div className="flex items-center gap-6 font-mono text-[11px]">
                        <a
                            href="https://github.com/whysooraj/spotify-roaster"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white transition-colors cursor-pointer"
                        >
                            Source Code
                        </a>
                        <span className="text-zinc-600">|</span>
                        <span className="text-zinc-500">MIT License</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
