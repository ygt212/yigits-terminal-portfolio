'use client';

// ============================================
// MATRIX RAIN - Canvas-based falling characters
// Exits on any key press or click
// ============================================

import { useEffect, useRef, useCallback } from 'react';

interface MatrixRainProps {
    active: boolean;
    onExit?: () => void;
}

export function MatrixRain({ active, onExit }: MatrixRainProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Handle exit on any key press or click
    const handleExit = useCallback(() => {
        if (active && onExit) {
            onExit();
        }
    }, [active, onExit]);

    // Listen for keyboard and click events
    useEffect(() => {
        if (!active) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore modifier keys alone
            if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
            handleExit();
        };

        const handleClick = () => {
            handleExit();
        };

        // Add listeners with a small delay to prevent immediate exit
        const timeoutId = setTimeout(() => {
            window.addEventListener('keydown', handleKeyDown);
            window.addEventListener('click', handleClick);
        }, 500);

        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('click', handleClick);
        };
    }, [active, handleExit]);

    // Canvas animation
    useEffect(() => {
        if (!active) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Matrix characters (Katakana + Numbers + Symbols)
        const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789@#$%^&*()';
        const charArray = chars.split('');

        const fontSize = 14;
        const columns = Math.floor(canvas.width / fontSize);

        // Array to track drop positions
        const drops: number[] = Array(columns).fill(1);

        // Animation
        const draw = () => {
            // Semi-transparent black to create fade effect
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Green text
            ctx.fillStyle = '#4af626';
            ctx.font = `${fontSize}px monospace`;

            for (let i = 0; i < drops.length; i++) {
                // Random character
                const char = charArray[Math.floor(Math.random() * charArray.length)];

                // Draw character
                ctx.fillText(char, i * fontSize, drops[i] * fontSize);

                // Reset drop to top randomly after it reaches bottom
                if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                    drops[i] = 0;
                }

                drops[i]++;
            }
        };

        const intervalId = setInterval(draw, 35);

        return () => {
            clearInterval(intervalId);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, [active]);

    if (!active) return null;

    return (
        <>
            <canvas
                ref={canvasRef}
                className="fixed inset-0 z-40 pointer-events-none"
                style={{ background: 'transparent' }}
            />
            {/* Clickable overlay */}
            <div
                className="fixed inset-0 z-[41] cursor-pointer"
                onClick={handleExit}
                style={{ background: 'transparent' }}
            />
            {/* Exit hint */}
            <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-[42] text-green-400 font-mono text-sm animate-pulse">
                Çıkmak için herhangi bir tuşa basın veya tıklayın
            </div>
        </>
    );
}
