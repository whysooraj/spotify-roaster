// Self-contained Web Audio API synthesizer for retro Nokia monophonic beeps
// Uses a shared singleton AudioContext to prevent audio hardware leak warnings

let sharedAudioContext = null;

function getAudioContext() {
    if (typeof window === 'undefined') return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
        sharedAudioContext = new AudioContextClass();
    }

    if (sharedAudioContext.state === 'suspended') {
        sharedAudioContext.resume().catch(() => {});
    }

    return sharedAudioContext;
}

export function playBeep(type) {
    if (typeof window === 'undefined') return;
    if (window.localStorage && window.localStorage.getItem('sound_muted') === 'true') {
        return;
    }
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'square'; // Authentic retro chiptune sound
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        const cleanup = () => {
            try {
                osc.disconnect();
                gain.disconnect();
            } catch {
                // Ignore disconnect if already released
            }
        };
        osc.onended = cleanup;

        const now = ctx.currentTime;
        
        if (type === 'click') {
            osc.frequency.setValueAtTime(600, now);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
            osc.start(now);
            osc.stop(now + 0.04);
        } else if (type === 'beep') {
            osc.frequency.setValueAtTime(440, now);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.start(now);
            osc.stop(now + 0.08);
        } else if (type === 'success') {
            // Nokia chime (double beep)
            osc.frequency.setValueAtTime(659.25, now); // E5
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.setValueAtTime(0.08, now + 0.08);
            osc.frequency.setValueAtTime(880, now + 0.08); // A5
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.start(now);
            osc.stop(now + 0.22);
        } else if (type === 'error') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, now);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.25);
        }
    } catch (e) {
        console.warn('Web Audio failed:', e);
    }
}
