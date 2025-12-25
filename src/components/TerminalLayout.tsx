'use client';

// ============================================
// TERMINAL LAYOUT - CRT Monitor Wrapper
// Full-screen with scanlines, vignette, and glow
// ============================================

import { ReactNode, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { config } from '@/config';

interface TerminalLayoutProps {
  children: ReactNode;
}

export function TerminalLayout({ children }: TerminalLayoutProps) {
  const [isBooted, setIsBooted] = useState(false);
  const [bootText, setBootText] = useState('');

  // Boot sequence animation
  useEffect(() => {
    // BIOS-style boot messages
    const bootSteps = [
      { text: 'BIOS Tarihi 01/01/2025 10:23:44 Ver: 1.0.0', delay: 100 },
      { text: 'CPU: Quantum Core i9-9900K @ 5.00GHz', delay: 300 },
      { text: 'Bellek Testi: 65536K TAMAM', delay: 600 },
      { text: 'Birincil Master Taranıyor ... Terminal OS Diski', delay: 900 },
      { text: 'Birincil Slave Taranıyor  ... Yok', delay: 1200 },
      { text: 'Sabit Diskten Başlatılıyor...', delay: 1800 },
      { text: 'Çekirdek Modülleri Yükleniyor...', delay: 2400 },
      { text: 'Dosya Sistemi Bağlanıyor...', delay: 2800 },
      { text: 'Terminal Hizmeti Başlatılıyor...', delay: 3200 },
      { text: 'Kullanıcı Arayüzü Yükleniyor...', delay: 3600 },
      { text: 'HAZIR.', delay: 8000 }
    ];

    let currentStep = 0;
    let timeoutId: NodeJS.Timeout;

    const processStep = () => {
      if (currentStep >= bootSteps.length) {
        timeoutId = setTimeout(() => setIsBooted(true), 500);
        return;
      }

      const step = bootSteps[currentStep];
      if (!step) return; // Safety check

      setBootText(prev => prev + '\n' + step.text);
      currentStep++;

      if (currentStep < bootSteps.length) {
        const nextDelay = bootSteps[currentStep].delay - (step.delay || 0);
        timeoutId = setTimeout(processStep, Math.max(0, nextDelay));
      } else {
        timeoutId = setTimeout(processStep, 500);
      }
    };

    // Start boot sequence
    timeoutId = setTimeout(processStep, 100);

    // Cleanup function
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  return (
    <div className="terminal-screen">
      {/* SCANLINE EFFECT - Horizontal lines overlay */}
      <div className="scanlines pointer-events-none" aria-hidden="true" />

      {/* VIGNETTE EFFECT - Corner darkening */}
      <div className="vignette pointer-events-none" aria-hidden="true" />

      {/* SCREEN GLOW - Ambient green glow */}
      <div className="screen-glow pointer-events-none" aria-hidden="true" />

      {/* BOOT SEQUENCE OVERLAY */}
      <AnimatePresence>
        {!isBooted && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
            transition={{ duration: 0.8 }}
            className="boot-screen"
          >
            <div className="boot-content">
              <motion.pre
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="boot-logo"
              >
                {config.terminal.ui.bootLogo}
              </motion.pre>
              <div className="boot-text-container">
                <pre className="boot-text">
                  {bootText}
                  <span className="cursor-blink">_</span>
                </pre>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT */}
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: isBooted ? 1 : 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="terminal-main"
      >
        {children}
      </motion.main>

    </div>
  );
}
