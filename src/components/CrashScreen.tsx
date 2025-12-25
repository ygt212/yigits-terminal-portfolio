'use client';

// ============================================
// CRASH SCREEN - Blue Screen of Death / Black Screen
// Simulates system crash after rm -rf /
// ============================================

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CrashScreenProps {
    active: boolean;
    onReboot?: () => void;
}

export function CrashScreen({ active, onReboot }: CrashScreenProps) {
    const [countdown, setCountdown] = useState(5);
    const [phase, setPhase] = useState<'deleting' | 'crashed' | 'rebooting'>('deleting');

    useEffect(() => {
        if (!active) {
            setPhase('deleting');
            setCountdown(5);
            return;
        }

        // Phase 1: Deleting files animation (already shown in terminal)
        // Phase 2: Crash screen
        const crashTimer = setTimeout(() => {
            setPhase('crashed');
        }, 100);

        return () => clearTimeout(crashTimer);
    }, [active]);

    useEffect(() => {
        if (phase !== 'crashed') return;

        // Countdown to reboot
        const interval = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setPhase('rebooting');
                    // Reload page after brief delay
                    setTimeout(() => {
                        window.location.reload();
                    }, 500);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [phase]);

    if (!active) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="fixed inset-0 z-[9999] flex items-center justify-center"
                style={{ background: '#0000aa' }}
            >
                <div className="text-center font-mono text-white max-w-2xl p-8">
                    {phase === 'crashed' && (
                        <>
                            <pre className="text-lg mb-8 text-left">
                                {`
   _____ _____  ___ _____ _____  __  __
  / ____|  __ \\|__ \\_   _|  __ \\|  \\/  |
 | (___ | |__) |  ) || | | |__) | \\  / |
  \\___ \\|  _  /  / / | | |  _  /| |\\/| |
  ____) | | \\ \\ / /_ | | | | \\ \\| |  | |
 |_____/|_|  \\_\\____||_| |_|  \\_\\_|  |_|
`}
                            </pre>
                            <h1 className="text-2xl font-bold mb-4">💀 FATAL SYSTEM ERROR 💀</h1>
                            <p className="text-lg mb-2">
                                Kritik sistem dosyaları silindi!
                            </p>
                            <p className="text-lg mb-4">
                                rm -rf / komutu başarıyla çalıştırıldı.
                            </p>
                            <div className="border-2 border-white p-4 inline-block">
                                <p className="text-xl">
                                    Sistem yeniden başlatılıyor: <span className="font-bold">{countdown}</span>
                                </p>
                            </div>
                            <p className="mt-8 text-sm opacity-70">
                                KERNEL PANIC - not syncing: Attempted to kill init!
                            </p>
                        </>
                    )}

                    {phase === 'rebooting' && (
                        <div className="flex flex-col items-center">
                            <div className="animate-spin w-12 h-12 border-4 border-white border-t-transparent rounded-full mb-4" />
                            <p className="text-xl">Yeniden başlatılıyor...</p>
                        </div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
