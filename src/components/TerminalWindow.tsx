'use client';

// ============================================
// TERMINAL WINDOW - Main Terminal Container
// Integrates useTerminal hook with UI components
// Includes Easter Egg support
// ============================================

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTerminal, useTerminalSound } from '@/hooks';
import { useKonamiCode } from '@/hooks/useKonamiCode';
import { HistoryDisplay } from './HistoryDisplay';
import { InputLine } from './InputLine';
import { MatrixRain } from './MatrixRain';
import { CrashScreen } from './CrashScreen';
import { config } from '@/config';

export function TerminalWindow() {
  const { playSound, setIsMuted, isMuted } = useTerminalSound({ volume: 0.15, enabled: true });
  const [isShaking, setIsShaking] = useState(false);

  // Wrap playSound to trigger shake on error
  const handlePlaySound = useCallback((type: 'type' | 'enter' | 'error') => {
    playSound(type);
    if (type === 'error') {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  }, [playSound]);

  const {
    history,
    currentInput,
    isProcessing,
    setInput,
    handleKeyDown,
    focusInput,
    inputRef,
    // Easter Egg States
    isMatrixMode,
    isCrashing,
    isGodMode,
    // Game States
    gameMode,
    // Easter Egg Actions
    toggleMatrix,
    triggerCrash,
    enableGodMode,
    // Game Actions
    startCrackGame,
    executeCommand
  } = useTerminal({
    onCommand: () => handlePlaySound('enter'),
    playSound: handlePlaySound,
    setIsMuted
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastProcessedCommandRef = useRef<string>('');

  // Check for Easter Egg triggers in history
  useEffect(() => {
    if (history.length === 0) return;

    const lastEntry = history[history.length - 1];
    const lastCommand = lastEntry.input.toLowerCase().trim();

    // Prevent processing the same command twice
    const commandKey = `${history.length}-${lastCommand}`;
    if (lastProcessedCommandRef.current === commandKey) return;
    lastProcessedCommandRef.current = commandKey;

    // Check for Matrix command
    if (lastCommand === 'matrix' || lastCommand === 'redpill' || lastCommand === 'neo') {
      toggleMatrix();
    }

    // Check for dangerous rm command
    if (lastCommand.startsWith('rm ') &&
      (lastCommand.includes('-rf /') || lastCommand.includes('-rf *'))) {
      // Delay the crash a bit for dramatic effect
      setTimeout(() => {
        triggerCrash();
      }, 1500);
    }

    // Check for Crack game command
    if (lastCommand === 'crack' || lastCommand === 'hack' || lastCommand === 'bruteforce' || lastCommand === 'kir') {
      startCrackGame();
    }
  }, [history, toggleMatrix, triggerCrash, startCrackGame]);

  // Konami Code handler
  const handleKonamiSuccess = useCallback(() => {
    enableGodMode();
    // Play victory sounds
    playSound('enter');
    setTimeout(() => playSound('enter'), 100);
    setTimeout(() => playSound('enter'), 200);

    // Add GOD MODE message to terminal
    executeCommand('echo 🎮 GOD MODE ENABLED - UNLIMITED POWER! 🎮');
  }, [enableGodMode, playSound, executeCommand]);

  // Enable Konami Code listener
  useKonamiCode({
    onSuccess: handleKonamiSuccess,
    enabled: !isGodMode // Disable after activation
  });

  // Auto-scroll to bottom when history changes and auto-focus input
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => focusInput(), 50);
  }, [history, focusInput]);

  // Auto-focus on initial mount
  useEffect(() => {
    focusInput();
  }, [focusInput]);

  // Focus input on terminal click
  const handleTerminalClick = useCallback((e: React.MouseEvent) => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) return;
    focusInput();
  }, [focusInput]);

  // Handle input changes
  const handleInputChange = useCallback((value: string) => {
    setInput(value);
  }, [setInput]);

  return (
    <>
      {/* Matrix Rain Effect */}
      <MatrixRain active={isMatrixMode} onExit={toggleMatrix} />

      {/* Crash Screen */}
      <CrashScreen active={isCrashing} />

      <motion.div
        initial={{ scale: 0.98, opacity: 0 }}
        animate={{
          scale: 1,
          opacity: 1,
          x: isShaking ? [0, -5, 5, -5, 5, 0] : 0
        }}
        transition={{
          type: 'spring',
          damping: 25,
          stiffness: 120,
          x: { duration: 0.4 }
        }}
        className={`terminal-window ${isGodMode ? 'god-mode' : ''}`}
        onClick={handleTerminalClick}
      >
        {/* Terminal Header Bar */}
        <div className="terminal-header">
          <div className="traffic-lights">
            <span className="light red" />
            <span className="light yellow" />
            <span className="light green" />
          </div>
          <span className="terminal-title">
            {isGodMode ? '⚡ GOD MODE ⚡' : config.terminal.ui.windowTitle}
          </span>
          <div className="header-spacer">
            {isMuted && <span className="mute-indicator">🔇</span>}
            {isGodMode && <span className="god-indicator">👑</span>}
          </div>
        </div>

        {/* Terminal Body */}
        <div className="terminal-body" id="terminal-output">
          <HistoryDisplay history={history} />
          <InputLine
            ref={inputRef}
            value={currentInput}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            isProcessing={isProcessing}
            gameMode={gameMode}
          />
          <div ref={messagesEndRef} />
        </div>
        {/* Mobile Command Bar - Only visible on mobile */}
        <div className="mobile-command-bar">
          <button
            className="mobile-cmd-btn"
            onClick={() => {
              // Simulate Tab keypress for autocomplete
              const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true });
              inputRef.current?.dispatchEvent(event);
              handleKeyDown({ key: 'Tab', preventDefault: () => { } } as React.KeyboardEvent);
            }}
          >
            TAB
          </button>
          <button
            className="mobile-cmd-btn"
            onClick={() => executeCommand('clear')}
          >
            CLS
          </button>
          <button
            className="mobile-cmd-btn"
            onClick={() => {
              if (gameMode === 'CRACK') {
                executeCommand('exit');
              } else if (isMatrixMode) {
                toggleMatrix();
              }
            }}
          >
            ESC
          </button>
          <button
            className="mobile-cmd-btn"
            onClick={() => executeCommand('help')}
          >
            HELP
          </button>
        </div>

        {/* Terminal Footer / Status Bar */}
        <div className="terminal-footer">
          <span className="hint">Komutlar için &quot;help&quot; yazın</span>
          <span className="shortcuts desktop-only">
            <kbd>↑↓</kbd> geçmiş
            <kbd>Tab</kbd> tamamla
            <kbd>Ctrl+L</kbd> temizle
          </span>
        </div>

      </motion.div>
    </>
  );
}
