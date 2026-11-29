'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { playBeep } from '@/lib/sound';

export function calculateArchetype(signals) {
    const { popularity = 50, genres = [], vibe, trackNames = [], artistNames = [] } = signals || {};
    const hasGenre = (g) => genres?.some(genre => genre?.toLowerCase?.().includes(g.toLowerCase())) || false;
    const hasArtist = (a) => artistNames?.some(artist => artist?.toLowerCase?.().includes(a.toLowerCase())) || false;

    if (hasGenre('k-pop') || hasGenre('j-pop') || hasGenre('anime')) {
        return { archetype: "STAN TWITTER BRIGADE", rarity: "1.5%", rarityClass: "MYTHIC OBSESSION" };
    } else if (hasGenre('shoegaze') || hasGenre('dream pop') || hasGenre('slowcore')) {
        return { archetype: "DISTORTION SADBOI", rarity: "1.9%", rarityClass: "MYTHIC GLOOM" };
    } else if (hasGenre('hyperpop') || hasGenre('glitchcore')) {
        return { archetype: "ADHD AUDIO TERRORIST", rarity: "1.1%", rarityClass: "SONIC ANARCHY" };
    } else if (hasGenre('bedroom pop') || hasGenre('indie surf')) {
        return { archetype: "SWEATER WEATHER CLICHE", rarity: "3.4%", rarityClass: "COFFEE SHOP VINTAGE" };
    } else if (hasGenre('emo') || hasGenre('midwest emo') || hasGenre('screamo')) {
        return { archetype: "MIDWEST EMO SURVIVOR", rarity: "2.4%", rarityClass: "NOSTALGIC TRAUMA" };
    } else if (hasGenre('metal') || hasGenre('deathcore') || hasGenre('metalcore')) {
        return { archetype: "BLAST-BEAT ENTHUSIAST", rarity: "3.2%", rarityClass: "HEAVY ROTATION" };
    } else if (hasGenre('punk') || hasGenre('post-punk') || hasGenre('grunge')) {
        return { archetype: "ANTI-SOCIETY REBEL", rarity: "2.8%", rarityClass: "VINTAGE CRINGE" };
    } else if (hasGenre('techno') || hasGenre('house') || hasGenre('trance') || hasGenre('drum and bass') || hasGenre('edm') || hasGenre('dubstep')) {
        return { archetype: "PERPETUAL 4AM RAVER", rarity: "2.9%", rarityClass: "NEON VIBE" };
    } else if (hasGenre('classical') || hasGenre('orchestral') || hasGenre('soundtrack') || hasGenre('score')) {
        return { archetype: "ORCHESTRAL MONOLOGUER", rarity: "1.2%", rarityClass: "LEGENDARY PLOTTER" };
    } else if (hasGenre('jazz') || hasGenre('blues') || hasGenre('bossa nova')) {
        return { archetype: "TIME SIGNATURE SNOB", rarity: "2.3%", rarityClass: "OFF-BEAT ELITIST" };
    } else if (hasGenre('lofi') || hasGenre('chill') || hasGenre('ambient')) {
        return { archetype: "CHILL-BEATS STUDY ZOMBIE", rarity: "4.7%", rarityClass: "STUDY NPC" };
    } else if (hasGenre('country') || hasGenre('bluegrass') || hasGenre('americana') || hasGenre('folk')) {
        return { archetype: "BOOT-SCOOTIN' AUX DRIFTER", rarity: "3.1%", rarityClass: "COUNTRY COUSIN" };
    } else if (hasGenre('reggaeton') || hasGenre('latin') || hasGenre('afrobeats')) {
        return { archetype: "SUMMER CARNIVAL ADDICT", rarity: "2.6%", rarityClass: "TROPICAL FEVER" };
    } else if (hasGenre('rap') || hasGenre('hip hop') || hasGenre('trap') || hasGenre('drill')) {
        return { archetype: "AUX CORD DICTATOR", rarity: "5.2%", rarityClass: "BASS CHASER" };
    } else if (hasGenre('r&b') || hasGenre('soul') || hasGenre('neo soul')) {
        return { archetype: "LATE NIGHT SIMP", rarity: "3.7%", rarityClass: "VELVET HEARTBREAK" };
    } else if (popularity < 35) {
        return { archetype: "UNDERGROUND RADIATOR SNOB", rarity: "3.0%", rarityClass: "LEGENDARY SHAME" };
    } else if (popularity < 45) {
        return { archetype: "PITCHFORK REVIEW WORSHIPPER", rarity: "4.2%", rarityClass: "OBSCURE PRETENSION" };
    } else if (vibe && vibe.energy > 0.75 && vibe.valence < 0.35) {
        return { archetype: "MUSICALLY FERAL", rarity: "1.8%", rarityClass: "MYTHIC DANGER" };
    } else if (vibe && vibe.valence < 0.35 && vibe.energy < 0.35) {
        return { archetype: "EMOTIONAL SUPPORT DJ", rarity: "3.5%", rarityClass: "UNCOMMON VIBE" };
    } else if (vibe && vibe.valence > 0.75 && vibe.energy > 0.75) {
        return { archetype: "MANIC SUNSHINE HYPERACTIVE", rarity: "2.7%", rarityClass: "CHAOTIC JOY" };
    } else if (genres && genres.length > 1 && genres[0]?.includes('pop') && (genres[1]?.includes('metal') || genres[1]?.includes('rock'))) {
        return { archetype: "GENRE WHIPLASH SYNDROME", rarity: "2.1%", rarityClass: "RARE WHIPLASH" };
    } else if (popularity > 82) {
        return { archetype: "ALGORITHM'S FAVORITE CHILD", rarity: "8.4%", rarityClass: "UNCOMMON POPULAR" };
    } else {
        return { archetype: "SONIC HYPOCRITE", rarity: "5.6%", rarityClass: "SKEPTICAL NOISE" };
    }
}

export function calculateTasteScore(popularity = 50, vibe) {
    return Math.max(12, Math.min(99, Math.round(100 - (popularity * 0.85) - (vibe ? vibe.energy * 8 : 0))));
}

export default function ModernObsidianView({
    roastId,
    roastData,
    isOwner = false,
    viewMode = 'modern',
    onSwitchMode,
    soundMuted = false,
    onToggleSound,
    apiKey = '',
    setApiKey,
    onAIRoast,
    regenerating = false,
}) {
    const [toast, setToast] = useState('');
    const [showNerdConfig, setShowNerdConfig] = useState(false);

    const {
        spotify_user,
        user_avatar,
        signals = {},
        title,
        roast_text,
        level,
        is_offline,
        top_artists = [],
        top_tracks = [],
    } = roastData;

    const { popularity = 50, genres = [], vibe } = signals;
    const { archetype, rarity, rarityClass } = calculateArchetype(signals);
    const tasteScore = calculateTasteScore(popularity, vibe);

    const showToastMessage = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3500);
    };

    const handleShare = async () => {
        playBeep('click');
        const shareUrl = `${window.location.origin}/share/${roastId}`;
        const shareTitle = `Spotify Roaster - ${spotify_user || 'Music Lover'} is "${title}"`;
        const shareText = `SpotifyRoaster judged my music taste and called me "${title}"!\n\n"${roast_text}"\n\nSee how cooked your taste is:`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: shareTitle,
                    text: shareText,
                    url: shareUrl,
                });
                return;
            } catch (err) {
                if (err.name !== 'AbortError') {
                    console.warn('Web Share API error, using clipboard fallback:', err);
                } else {
                    return;
                }
            }
        }

        if (navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
                showToastMessage('Roast link copied to clipboard!');
            } catch (err) {
                showToastMessage(`Share URL: ${shareUrl}`);
            }
        } else {
            showToastMessage(`Share URL: ${shareUrl}`);
        }
    };

    const handleDownloadClick = () => {
        playBeep('click');
        showToastMessage('Downloading roast card...');
    };

    return (
        <div className="w-full flex flex-col items-center">
            {/* Toast Feedback */}
            {toast && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#181818] text-[#f8f8f6] border border-[#1db954] px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2 text-sm font-medium animate-fade-in">
                    <span className="w-2 h-2 rounded-full bg-[#1db954] animate-pulse"></span>
                    <span>{toast}</span>
                </div>
            )}

            {/* Top Navigation Bar */}
            <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-zinc-800">
                <Link
                    href="/"
                    onClick={() => playBeep('click')}
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors font-mono"
                >
                    <span>← RETURN TO ROASTER</span>
                </Link>

                <div className="flex items-center gap-2">
                    {/* View Switcher Toggle */}
                    <div className="inline-flex p-1 bg-[#181818] border border-zinc-800 rounded-full text-xs font-medium">
                        <button
                            type="button"
                            onClick={() => onSwitchMode && onSwitchMode('modern')}
                            className={`px-3 py-1 rounded-full transition-colors flex items-center gap-1.5 ${
                                viewMode === 'modern'
                                    ? 'bg-[#1db954] text-black font-bold shadow-xs'
                                    : 'text-zinc-400 hover:text-white'
                            }`}
                        >
                            <span>Modern Obsidian</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => onSwitchMode && onSwitchMode('nokia')}
                            className={`px-3 py-1 rounded-full transition-colors font-mono flex items-center gap-1.5 ${
                                viewMode === 'nokia'
                                    ? 'bg-[#7aa12c] text-[#050a01] font-bold shadow-xs'
                                    : 'text-zinc-400 hover:text-white'
                            }`}
                        >
                            <span>Nokia 3310</span>
                        </button>
                    </div>

                    {onToggleSound && (
                        <button
                            type="button"
                            onClick={onToggleSound}
                            title={soundMuted ? "Enable sound" : "Mute sound"}
                            className="px-2.5 py-1 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800 rounded-lg text-xs font-mono transition-colors"
                        >
                            {soundMuted ? 'MUTE' : 'BEEP'}
                        </button>
                    )}
                </div>
            </div>

            {/* Main Obsidian Content */}
            <div className="w-full flex flex-col gap-6">
                
                {/* User Identity Header Card */}
                <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        {user_avatar ? (
                            <img
                                src={user_avatar}
                                alt="User Avatar"
                                className="w-16 h-16 rounded-full border-2 border-zinc-700 object-cover shrink-0"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-full bg-zinc-800 border-2 border-zinc-700 flex items-center justify-center text-2xl font-black text-[#1db954] shrink-0">
                                {spotify_user ? spotify_user[0].toUpperCase() : 'U'}
                            </div>
                        )}
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <span className="font-extrabold text-2xl text-white tracking-tight">
                                    {spotify_user || 'Music Lover'}
                                </span>
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[#1db954]/10 text-[#1db954] border border-[#1db954]/25">
                                    VERIFIED AUDIT
                                </span>
                            </div>
                            <span className="text-xs text-zinc-400 font-mono mt-1">
                                DOSSIER RECORD // {title || 'The Mystery Listener'}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1">
                        <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-mono">
                            VERDICT SEVERITY
                        </span>
                        <span className="text-sm font-bold text-white bg-zinc-800/80 border border-zinc-700/80 px-3 py-1 rounded-full">
                            {level || 'MILDLY COOKED'}
                        </span>
                    </div>
                </div>

                {/* Hero Roast Section */}
                <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col gap-6 relative overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-col">
                            <span className="text-xs uppercase font-mono font-bold text-[#1db954] tracking-wider">
                                TASTE ARCHETYPE
                            </span>
                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mt-1">
                                {archetype}
                            </h1>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">
                            {rarityClass} // {rarity} FREQUENCY
                        </span>
                    </div>

                    {/* Roast Quote Card */}
                    <div className="bg-[#121212] border border-zinc-800/80 rounded-xl p-6 sm:p-8 relative">
                        <div className="text-[#1db954] text-4xl font-serif font-black leading-none mb-2 select-none opacity-60">
                            “
                        </div>
                        <p className="text-lg sm:text-xl md:text-2xl text-[#f8f8f6] font-medium leading-relaxed tracking-tight">
                            {roast_text}
                        </p>
                    </div>

                    {/* Action Bar (Download & Native Share) */}
                    <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                        <a
                            href={`/api/og/${roastId}?download=1`}
                            download={`spotify-roast-${roastId}.png`}
                            onClick={handleDownloadClick}
                            className="w-full sm:w-auto flex-1 bg-[#1db954] hover:bg-[#1ed760] text-black font-extrabold text-sm uppercase px-6 py-3.5 rounded-full transition-transform active:scale-95 shadow-xs flex items-center justify-center gap-2 text-center"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
                            </svg>
                            <span>Download Roast Card (1200x630)</span>
                        </a>

                        <button
                            type="button"
                            onClick={handleShare}
                            className="w-full sm:w-auto bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm px-6 py-3.5 rounded-full transition-colors flex items-center justify-center gap-2 text-center"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" />
                            </svg>
                            <span>Share Roast</span>
                        </button>
                    </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Mainstream Index */}
                    <div className="bg-[#181818] border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-3">
                        <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
                            <span>MAINSTREAM INDEX</span>
                            <span className="text-[#1db954] font-bold">{popularity}%</span>
                        </div>
                        <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                            <div
                                className="bg-[#1db954] h-full rounded-full transition-all duration-1000"
                                style={{ width: `${Math.min(100, Math.max(0, popularity))}%` }}
                            />
                        </div>
                        <span className="text-xs text-zinc-300 font-medium">
                            {popularity > 75 ? 'Heavy Mainstream Radio Bias' : popularity < 40 ? 'Obscure Hipster Bias' : 'Balanced Listener'}
                        </span>
                    </div>

                    {/* Taste Score */}
                    <div className="bg-[#181818] border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-3">
                        <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
                            <span>TASTE SCORE</span>
                            <span className="text-white font-bold">{tasteScore} / 100</span>
                        </div>
                        <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                            <div
                                className="bg-amber-400 h-full rounded-full transition-all duration-1000"
                                style={{ width: `${tasteScore}%` }}
                            />
                        </div>
                        <span className="text-xs text-zinc-300 font-medium">
                            {tasteScore < 30 ? 'Critically Compromised' : tasteScore < 60 ? 'Questionable Standards' : 'Passable Authenticity'}
                        </span>
                    </div>

                    {/* Primary Genre */}
                    <div className="bg-[#181818] border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-3">
                        <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
                            <span>PRIMARY GENRE</span>
                            <span className="text-zinc-500 font-mono">HABITUAL</span>
                        </div>
                        <div className="text-xl font-bold text-white capitalize truncate">
                            {genres[0] || 'Eclectic / Mixed'}
                        </div>
                        <span className="text-xs text-zinc-400">
                            {genres[1] ? `Secondary: ${genres[1]}` : 'Single Genre Monopoly'}
                        </span>
                    </div>
                </div>

                {/* Vibe Details Bar */}
                {vibe && (
                    <div className="bg-[#181818] border border-zinc-800 rounded-xl p-6 flex flex-col gap-4">
                        <span className="text-xs uppercase font-mono font-bold text-zinc-400">
                            ACOUSTIC VIBE TELEMETRY
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-1.5">
                                <div className="flex justify-between text-xs font-mono">
                                    <span className="text-zinc-400">HAPPINESS / VALENCE</span>
                                    <span className="text-white font-bold">{Math.round((vibe.valence || 0.5) * 100)}%</span>
                                </div>
                                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                                    <div
                                        className="bg-[#1db954] h-full rounded-full"
                                        style={{ width: `${Math.round((vibe.valence || 0.5) * 100)}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                                    <span>MELANCHOLY</span>
                                    <span>EUPHORIC</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <div className="flex justify-between text-xs font-mono">
                                    <span className="text-zinc-400">SONIC ENERGY</span>
                                    <span className="text-white font-bold">{Math.round((vibe.energy || 0.5) * 100)}%</span>
                                </div>
                                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                                    <div
                                        className="bg-amber-400 h-full rounded-full"
                                        style={{ width: `${Math.round((vibe.energy || 0.5) * 100)}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                                    <span>DORMANT</span>
                                    <span>UNHINGED</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Evidence Section: Artists and Tracks */}
                {((top_artists && top_artists.length > 0) || (top_tracks && top_tracks.length > 0)) && (
                    <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                            <div className="flex flex-col">
                                <span className="text-xs uppercase font-mono font-bold text-[#1db954]">
                                    THE EVIDENCE LOCKER
                                </span>
                                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                                    What Spotify Found In Your History
                                </h3>
                            </div>
                            <span className="text-xs font-mono text-zinc-400">VERIFIED DATA</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Top Artists */}
                            {top_artists && top_artists.length > 0 && (
                                <div className="flex flex-col gap-3">
                                    <span className="text-xs uppercase font-mono font-bold text-zinc-400">
                                        WHAT MADE YOU THIS WAY
                                    </span>
                                    <div className="flex flex-col gap-2">
                                        {top_artists.map((artist, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-3 bg-[#121212] border border-zinc-800/80 p-2.5 rounded-xl hover:border-zinc-700 transition-colors"
                                            >
                                                <span className="font-mono text-xs text-zinc-500 w-5 text-center font-bold">
                                                    {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                {artist.image ? (
                                                    <img
                                                        src={artist.image}
                                                        alt={artist.name}
                                                        className="w-10 h-10 rounded-full object-cover shrink-0 border border-zinc-700/50"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-xs text-zinc-400 shrink-0">
                                                        {artist.name ? artist.name[0] : 'A'}
                                                    </div>
                                                )}
                                                <div className="flex flex-col truncate">
                                                    <span className="text-sm font-bold text-white truncate">
                                                        {artist.name}
                                                    </span>
                                                    {artist.genres && artist.genres.length > 0 && (
                                                        <span className="text-[11px] text-zinc-400 capitalize truncate font-mono">
                                                            {artist.genres.slice(0, 2).join(' · ')}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Top Tracks */}
                            {top_tracks && top_tracks.length > 0 && (
                                <div className="flex flex-col gap-3">
                                    <span className="text-xs uppercase font-mono font-bold text-zinc-400">
                                        YOUR MUSICAL CRIMES
                                    </span>
                                    <div className="flex flex-col gap-2">
                                        {top_tracks.map((track, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-3 bg-[#121212] border border-zinc-800/80 p-2.5 rounded-xl hover:border-zinc-700 transition-colors"
                                            >
                                                <span className="font-mono text-xs text-zinc-500 w-5 text-center font-bold">
                                                    {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                {track.image ? (
                                                    <img
                                                        src={track.image}
                                                        alt={track.name}
                                                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-zinc-700/50"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center font-bold text-xs text-zinc-400 shrink-0">
                                                        ♫
                                                    </div>
                                                )}
                                                <div className="flex flex-col truncate">
                                                    <span className="text-sm font-bold text-white truncate">
                                                        {track.name}
                                                    </span>
                                                    <span className="text-[11px] text-zinc-400 truncate font-mono">
                                                        {track.artist}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Extra CTA for shared views */}
                {!isOwner && (
                    <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-8 flex flex-col items-center text-center gap-4">
                        <span className="text-xs font-mono font-bold uppercase text-[#1db954]">
                            Think you have better music taste?
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-black text-white">
                            Put your Spotify playlist on trial.
                        </h3>
                        <Link
                            href="/"
                            onClick={() => playBeep('click')}
                            className="bg-[#1db954] hover:bg-[#1ed760] text-black font-extrabold text-sm uppercase px-8 py-3.5 rounded-full transition-transform active:scale-95 shadow-xs"
                        >
                            Get Your Taste Roasted
                        </Link>
                    </div>
                )}

                {/* AI Re-Roast Configuration (for owner on results page) */}
                {isOwner && (
                    <div className="flex flex-col gap-3">
                        <button
                            type="button"
                            onClick={() => setShowNerdConfig(!showNerdConfig)}
                            className="text-xs text-zinc-400 hover:text-white font-mono self-start transition-colors underline"
                        >
                            {showNerdConfig ? '[-] Hide Gemini AI Engine Config' : '[+] Custom Gemini AI Brutality Config'}
                        </button>

                        {showNerdConfig && (
                            <div className="bg-[#181818] border border-zinc-800 rounded-xl p-5 flex flex-col gap-4 text-sm">
                                <div className="flex justify-between items-center text-xs font-mono">
                                    <span className="text-zinc-400">ACTIVE ENGINE:</span>
                                    <span className="text-[#1db954] font-bold">
                                        {is_offline ? 'Local Fallback Engine' : 'Gemini AI Server Engine'}
                                    </span>
                                </div>

                                {is_offline && onAIRoast && (
                                    <div className="flex flex-col gap-3">
                                        <p className="text-xs text-zinc-300">
                                            This roast was generated with the local offline fallback rules. Provide a Gemini API key to run high-brutality generative roasting.
                                        </p>
                                        <div className="flex flex-col sm:flex-row gap-2">
                                            <input
                                                type="password"
                                                placeholder="ENTER GEMINI API KEY"
                                                value={apiKey}
                                                onChange={(e) => setApiKey && setApiKey(e.target.value)}
                                                className="bg-black/40 border border-zinc-700 text-white rounded-lg px-3 py-2 text-xs font-mono flex-1 focus:border-[#1db954]"
                                            />
                                            <button
                                                type="button"
                                                onClick={onAIRoast}
                                                disabled={regenerating}
                                                className="bg-[#1db954] text-black font-bold text-xs uppercase px-4 py-2 rounded-lg hover:bg-[#1ed760] transition-colors disabled:opacity-50"
                                            >
                                                {regenerating ? 'Roasting...' : 'Re-Roast with AI'}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
