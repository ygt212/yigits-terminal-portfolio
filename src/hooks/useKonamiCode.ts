'use client';

// ============================================
// KONAMI CODE HOOK
// Listens for: ↑ ↑ ↓ ↓ ← → ← → b a
// ============================================

import { useEffect, useCallback, useRef } from 'react';

const KONAMI_CODE = [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'KeyB',
    'KeyA'
];

interface UseKonamiCodeOptions {
    onSuccess: () => void;
    enabled?: boolean;
}

export function useKonamiCode({ onSuccess, enabled = true }: UseKonamiCodeOptions) {
    const inputRef = useRef<string[]>([]);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (!enabled) return;

        // Clear timeout if exists
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // Get the key code
        const key = event.code;

        // Add to input sequence
        inputRef.current.push(key);

        // Keep only the last N keys (where N is the length of Konami Code)
        if (inputRef.current.length > KONAMI_CODE.length) {
            inputRef.current.shift();
        }

        // Check if sequence matches
        const isMatch = inputRef.current.length === KONAMI_CODE.length &&
            inputRef.current.every((k, i) => k === KONAMI_CODE[i]);

        if (isMatch) {
            inputRef.current = [];
            onSuccess();
        }

        // Reset after 2 seconds of inactivity
        timeoutRef.current = setTimeout(() => {
            inputRef.current = [];
        }, 2000);
    }, [onSuccess, enabled]);

    useEffect(() => {
        if (!enabled) return;

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [handleKeyDown, enabled]);
}
