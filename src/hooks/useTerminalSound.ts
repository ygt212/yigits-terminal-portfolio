'use client';

import { useState, useCallback, useRef, useEffect } from 'react';

interface UseTerminalSoundOptions {
    volume?: number; // 0.0 to 1.0 (Master volume)
    enabled?: boolean;
}

/**
 * Web Audio API based Sound Synthesizer
 * No external files required. Generates sounds on the fly.
 */
export function useTerminalSound({ volume = 0.5, enabled = true }: UseTerminalSoundOptions = {}) {
    const [isMuted, setIsMuted] = useState(!enabled);
    const audioContextRef = useRef<AudioContext | null>(null);

    // Initialize Audio Context on first user interaction or mount
    useEffect(() => {
        // Only init if supported
        if (typeof window !== 'undefined' && !audioContextRef.current) {
            // We'll lazy init on first play to respect autoplay policies
        }
    }, []);

    const getContext = useCallback(() => {
        if (!audioContextRef.current) {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioCtx) {
                audioContextRef.current = new AudioCtx();
            }
        }
        return audioContextRef.current;
    }, []);

    /**
     * Play a synthesized sound
     * @param freq Frequency in Hz
     * @param type Oscillator type
     * @param duration Duration in seconds
     */
    const playTone = useCallback((freq: number, type: OscillatorType, duration: number, volMultiplier: number = 1) => {
        if (isMuted) return;

        const ctx = getContext();
        if (!ctx) return;

        // Resume if suspended (browser autoplay policy)
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => { });
        }

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        // Envelope (Attack - Decay) for retro feel
        // Start at 0 volume
        gain.gain.setValueAtTime(0, ctx.currentTime);
        // Click (Attack)
        gain.gain.linearRampToValueAtTime(volume * volMultiplier, ctx.currentTime + 0.01);
        // Decay
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + duration);
    }, [isMuted, volume, getContext]);

    const toggleMute = useCallback(() => {
        setIsMuted(prev => !prev);
    }, []);

    const playSound = useCallback((type: 'type' | 'enter' | 'error') => {
        if (isMuted) return;

        try {
            switch (type) {
                case 'type':
                    // High pitch, very short sine wave (Mechanical keyboard click feel)
                    // Introduce slight random variation for realism
                    const randomPitch = 800 + Math.random() * 200;
                    playTone(randomPitch, 'sine', 0.05, 0.3);
                    break;

                case 'enter':
                    // Success sound (retro coin/powerup)
                    // Two tones rapidly
                    playTone(600, 'square', 0.1, 0.5);
                    setTimeout(() => playTone(900, 'square', 0.15, 0.5), 50);
                    break;

                case 'error':
                    // Low pitch sawtooth (Buzz)
                    playTone(150, 'sawtooth', 0.2, 0.6);
                    break;
            }
        } catch (error) {
            console.warn('Audio synth failed:', error);
        }
    }, [isMuted, playTone]);

    return {
        playSound,
        isMuted,
        setIsMuted, // Allow setting exact state
        toggleMute
    };
}
