'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
    calculateArchetype,
    calculateTasteScore,
    cleanGenres,
    getRealVibe,
    hasRealPopularity,
} from '@/lib/archetype';

export default function ModernObsidianView({
    roastId,
    roastData,
    isOwner = false,
    apiKey = '',
    setApiKey,
    onAIRoast,
    regenerating = false,
    rerollError = '',
}) {
    const [toast, setToast] = useState('');
    const [showEngineConfig, setShowEngineConfig] = useState(false);
    const toastTimerRef = useRef(null);

    useEffect(() => () => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    }, []);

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

    const genres = cleanGenres(signals?.genres);
    const showPopularity = hasRealPopularity(signals);
    const vibe = getRealVibe(signals);
    const { archetype, tag } = calculateArchetype(signals);
    const tasteScore = calculateTasteScore(signals);
    const isManual = Boolean(signals?.isManual);

    const showToastMessage = (msg) => {
        setToast(msg);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setToast(''), 3500);
    };

    const handleShare = async () => {
        const shareUrl = `${window.location.origin}/share/${roastId}`;
        const shareTitle = `Spotify Roaster - ${spotify_user || 'Listener'} (${title || archetype})`;
        const shareText = `Spotify Roaster called my taste "${title || archetype}":\n\n"${roast_text}"\n\nTry it:`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: shareTitle,
                    text: shareText,
                    url: shareUrl,
                });
                return;
            } catch (err) {
                if (err.name === 'AbortError') return;
                console.warn('Web Share API error, using clipboard fallback:', err);
            }
        }

        if (navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
                showToastMessage('Roast link copied');
            } catch {
                showToastMessage(`Share URL: ${shareUrl}`);
            }
        } else {
            showToastMessage(`Share URL: ${shareUrl}`);
        }
    };

    const handleDownloadClick = () => {
        showToastMessage('Downloading roast card...');
    };

    return (
        <div className="w-full flex flex-col items-center">
            {toast && (
                <div className="fixed bottom-6 right-6 z-50 bg-[#181818] text-[#f8f8f6] border border-[#1db954] px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2 text-sm font-medium">
                    <span className="w-2 h-2 rounded-full bg-[#1db954]"></span>
                    <span>{toast}</span>
                </div>
            )}

            <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-zinc-800">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors font-mono cursor-pointer"
                >
                    <span>Back</span>
                </Link>
            </div>

            <div className="w-full flex flex-col gap-6">
                <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        {user_avatar ? (
                            <img
                                src={user_avatar}
                                alt={spotify_user || 'User avatar'}
                                width={64}
                                height={64}
                                className="w-16 h-16 rounded-full border-2 border-zinc-700 object-cover shrink-0"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-full bg-zinc-800 border-2 border-zinc-700 flex items-center justify-center text-2xl font-black text-[#1db954] shrink-0">
                                {spotify_user ? spotify_user[0].toUpperCase() : 'U'}
                            </div>
                        )}
                        <div className="flex flex-col">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-extrabold text-2xl text-white tracking-tight">
                                    {spotify_user || 'Listener'}
                                </span>
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[#1db954]/10 text-[#1db954] border border-[#1db954]/25">
                                    {isManual ? 'MANUAL INPUT' : 'SPOTIFY ROAST'}
                                </span>
                            </div>
                            <span className="text-xs text-zinc-400 font-mono mt-1">
                                {title || archetype}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1">
                        <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-mono">
                            Verdict
                        </span>
                        <span className="text-sm font-bold text-white bg-zinc-800/80 border border-zinc-700/80 px-3 py-1 rounded-full">
                            {level || 'mildly rough'}
                        </span>
                    </div>
                </div>

                <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-col">
                            <span className="text-xs uppercase font-mono font-bold text-[#1db954] tracking-wider">
                                Listener type
                            </span>
                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mt-1">
                                {archetype}
                            </h1>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">
                            {tag}
                        </span>
                    </div>

                    <div className="bg-[#121212] border border-zinc-800/80 rounded-xl p-6 sm:p-8">
                        <p className="text-lg sm:text-xl md:text-2xl text-[#f8f8f6] font-medium leading-relaxed tracking-tight">
                            {roast_text}
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                        <a
                            href={`/api/og/${roastId}?download=1`}
                            download={`spotify-roast-${roastId}.png`}
                            onClick={handleDownloadClick}
                            className="w-full sm:w-auto flex-1 bg-[#1db954] hover:bg-[#1ed760] text-black font-extrabold text-sm uppercase px-6 py-3.5 rounded-full transition-colors flex items-center justify-center gap-2 text-center cursor-pointer"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
                            </svg>
                            <span>Download Roast Card</span>
                        </a>

                        <button
                            type="button"
                            onClick={handleShare}
                            className="w-full sm:w-auto bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm px-6 py-3.5 rounded-full transition-colors flex items-center justify-center gap-2 text-center cursor-pointer"
                        >
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" />
                            </svg>
                            <span>Share Roast</span>
                        </button>
                    </div>
                </div>

                {(showPopularity || genres.length > 0) && (
                    <div className={`grid grid-cols-1 ${showPopularity ? 'md:grid-cols-3' : 'md:grid-cols-1'} gap-4`}>
                        {showPopularity && (
                            <div className="bg-[#181818] border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-3">
                                <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
                                    <span>MAINSTREAM</span>
                                    <span className="text-[#1db954] font-bold tabular-nums">{signals.popularity}%</span>
                                </div>
                                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                                    <div
                                        className="bg-[#1db954] h-full rounded-full"
                                        style={{ width: `${Math.min(100, Math.max(0, signals.popularity))}%` }}
                                    />
                                </div>
                                <span className="text-xs text-zinc-300 font-medium">
                                    {signals.popularity > 75 ? 'Mostly chart hits' : signals.popularity < 40 ? 'Mostly off-chart' : 'Mix of big and small'}
                                </span>
                            </div>
                        )}

                        {showPopularity && tasteScore !== null && (
                            <div className="bg-[#181818] border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-3">
                                <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
                                    <span>OBSCURITY SCORE</span>
                                    <span className="text-white font-bold tabular-nums">{tasteScore} / 100</span>
                                </div>
                                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                                    <div
                                        className="bg-amber-400 h-full rounded-full"
                                        style={{ width: `${tasteScore}%` }}
                                    />
                                </div>
                                <span className="text-xs text-zinc-300 font-medium">
                                    {tasteScore < 30 ? 'Straight off Top 50' : tasteScore < 60 ? 'Middle ground' : 'Deep cuts territory'}
                                </span>
                            </div>
                        )}

                        {genres.length > 0 && (
                            <div className="bg-[#181818] border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-3">
                                <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
                                    <span>TOP GENRE</span>
                                    <span className="text-zinc-500 font-mono">FROM ARTISTS</span>
                                </div>
                                <div className="text-xl font-bold text-white capitalize truncate">
                                    {genres[0]}
                                </div>
                                <span className="text-xs text-zinc-400">
                                    {genres[1] ? `Next up: ${genres[1]}` : 'Main genre in your list'}
                                </span>
                            </div>
                        )}
                    </div>
                )}

                {isManual && !showPopularity && (
                    <p className="text-xs text-zinc-500 font-mono px-1">
                        Manual entry only: popularity, mood, and energy stats are not measured without Spotify login.
                    </p>
                )}

                {vibe && (
                    <div className="bg-[#181818] border border-zinc-800 rounded-xl p-6 flex flex-col gap-4">
                        <span className="text-xs uppercase font-mono font-bold text-zinc-400">
                            Mood and energy
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-1.5">
                                <div className="flex justify-between text-xs font-mono">
                                    <span className="text-zinc-400">VALENCE</span>
                                    <span className="text-white font-bold tabular-nums">{Math.round(vibe.valence * 100)}%</span>
                                </div>
                                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                                    <div
                                        className="bg-[#1db954] h-full rounded-full"
                                        style={{ width: `${Math.round(vibe.valence * 100)}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                                    <span>Sad</span>
                                    <span>Upbeat</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <div className="flex justify-between text-xs font-mono">
                                    <span className="text-zinc-400">ENERGY</span>
                                    <span className="text-white font-bold tabular-nums">{Math.round(vibe.energy * 100)}%</span>
                                </div>
                                <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                                    <div
                                        className="bg-amber-400 h-full rounded-full"
                                        style={{ width: `${Math.round(vibe.energy * 100)}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                                    <span>Calm</span>
                                    <span>Intense</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {((top_artists && top_artists.length > 0) || (top_tracks && top_tracks.length > 0)) && (
                    <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                            <div className="flex flex-col">
                                <span className="text-xs uppercase font-mono font-bold text-[#1db954]">
                                    What gave it away
                                </span>
                                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                                    {isManual ? 'Artists you entered' : 'Top artists and tracks'}
                                </h3>
                            </div>
                            <span className="text-xs font-mono text-zinc-400">
                                {isManual ? 'MANUAL' : 'LAST 6 MONTHS'}
                            </span>
                        </div>

                        <div className={`grid grid-cols-1 ${top_tracks?.length > 0 ? 'md:grid-cols-2' : ''} gap-8`}>
                            {top_artists && top_artists.length > 0 && (
                                <div className="flex flex-col gap-3">
                                    <span className="text-xs uppercase font-mono font-bold text-zinc-400">
                                        {isManual ? 'Entered artists' : 'Top artists'}
                                    </span>
                                    <div className="flex flex-col gap-2">
                                        {top_artists.map((artist, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-3 bg-[#121212] border border-zinc-800/80 p-2.5 rounded-xl"
                                            >
                                                <span className="font-mono text-xs text-zinc-500 w-5 text-center font-bold tabular-nums">
                                                    {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                {artist.image ? (
                                                    <img
                                                        src={artist.image}
                                                        alt={artist.name}
                                                        width={40}
                                                        height={40}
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

                            {top_tracks && top_tracks.length > 0 && (
                                <div className="flex flex-col gap-3">
                                    <span className="text-xs uppercase font-mono font-bold text-zinc-400">
                                        Top tracks
                                    </span>
                                    <div className="flex flex-col gap-2">
                                        {top_tracks.map((track, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-3 bg-[#121212] border border-zinc-800/80 p-2.5 rounded-xl"
                                            >
                                                <span className="font-mono text-xs text-zinc-500 w-5 text-center font-bold tabular-nums">
                                                    {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                {track.image ? (
                                                    <img
                                                        src={track.image}
                                                        alt={track.name}
                                                        width={40}
                                                        height={40}
                                                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-zinc-700/50"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center font-bold text-xs text-zinc-400 shrink-0">
                                                        {track.name?.[0] || '-'}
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

                {!isOwner && (
                    <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-8 flex flex-col items-center text-center gap-4">
                        <h3 className="text-2xl sm:text-3xl font-black text-white">
                            Want to try yours?
                        </h3>
                        <Link
                            href="/"
                            className="bg-[#1db954] hover:bg-[#1ed760] text-black font-extrabold text-sm uppercase px-8 py-3.5 rounded-full transition-colors cursor-pointer"
                        >
                            Roast your Spotify
                        </Link>
                    </div>
                )}

                {isOwner && onAIRoast && (
                    <div className="flex flex-col gap-3">
                        <button
                            type="button"
                            onClick={() => setShowEngineConfig(!showEngineConfig)}
                            className="text-xs text-zinc-400 hover:text-white font-mono self-start transition-colors underline cursor-pointer"
                        >
                            {showEngineConfig ? 'Hide re-roll options' : 'Re-roll roast or use your own API key'}
                        </button>

                        {showEngineConfig && (
                            <div className="bg-[#181818] border border-zinc-800 rounded-xl p-5 flex flex-col gap-4 text-sm">
                                <div className="flex justify-between items-center text-xs font-mono">
                                    <span className="text-zinc-400">SOURCE</span>
                                    <span className="text-[#1db954] font-bold">
                                        {is_offline ? 'Offline fallback' : 'Gemini'}
                                    </span>
                                </div>

                                <p className="text-xs text-zinc-300">
                                    {is_offline
                                        ? 'This roast used the offline fallback. Paste a Gemini API key below (or try again if the server key is configured) to write a fresh one.'
                                        : 'Run it again for a different angle. Leave the key blank to use the server Gemini key.'}
                                </p>

                                <div className="flex flex-col sm:flex-row gap-2">
                                    <input
                                        type="password"
                                        aria-label="Optional Gemini API key"
                                        placeholder="Optional Gemini API key"
                                        value={apiKey}
                                        onChange={(e) => setApiKey && setApiKey(e.target.value)}
                                        className="bg-black/40 border border-zinc-700 text-white rounded-lg px-3 py-2 text-xs font-mono flex-1 focus:border-[#1db954]"
                                    />
                                    <button
                                        type="button"
                                        onClick={onAIRoast}
                                        disabled={regenerating}
                                        className="bg-[#1db954] text-black font-bold text-xs uppercase px-4 py-2 rounded-lg hover:bg-[#1ed760] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        {regenerating ? 'Writing...' : 'Re-roll roast'}
                                    </button>
                                </div>

                                {rerollError && (
                                    <p role="alert" className="text-xs text-red-400 font-mono">
                                        {rerollError}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
