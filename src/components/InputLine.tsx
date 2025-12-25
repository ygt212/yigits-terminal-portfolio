'use client';

// ============================================
// INPUT LINE - Command input with prompt
// guest@portfolio:~$ format with focus handling
// ============================================

import { forwardRef, memo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { config } from '@/config';

interface InputLineProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  isProcessing: boolean;
  gameMode?: 'OFF' | 'CRACK';
}

export const InputLine = memo(forwardRef<HTMLInputElement, InputLineProps>(
  function InputLine({ value, onChange, onKeyDown, isProcessing, gameMode = 'OFF' }, ref) {

    // Re-focus input on click anywhere
    const handleContainerClick = useCallback(() => {
      if (ref && typeof ref !== 'function' && ref.current) {
        ref.current.focus();
      }
    }, [ref]);

    // Scroll input into view when focused (for mobile keyboard)
    const handleFocus = useCallback(() => {
      // Delay to wait for mobile keyboard to appear
      setTimeout(() => {
        if (ref && typeof ref !== 'function' && ref.current) {
          ref.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 300);
    }, [ref]);

    const { user, host, symbol } = config.terminal.prompt;
    const isCrackMode = gameMode === 'CRACK';

    return (
      <div className="input-line-container" onClick={handleContainerClick}>
        {/* Prompt - Normal or Hacker Mode */}
        {isCrackMode ? (
          <div className="prompt-wrapper crack-mode">
            <span className="crack-prompt">BRUTE_FORCE_ATTACK</span>
            <span className="crack-symbol"> &gt;</span>
          </div>
        ) : (
          <div className="prompt-wrapper">
            <span className="prompt-user">{user}@{host}</span>
            <span className="prompt-separator">:</span>
            <span className="prompt-path">~</span>
            <span className="prompt-dollar">{symbol}</span>
          </div>
        )}

        {/* Input Field */}
        <div className="input-wrapper">
          <input
            ref={ref}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            onFocus={handleFocus}
            disabled={isProcessing}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="send"
            className="terminal-input"
            aria-label="Terminal command input"
          />

          {/* Blinking Cursor (when input is empty) */}
          {!value && !isProcessing && (
            <span className="blinking-cursor">█</span>
          )}

          {/* Processing Indicator */}
          {isProcessing && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="processing"
            >
              <span className="dot">●</span>
              <span className="dot">●</span>
              <span className="dot">●</span>
            </motion.span>
          )}
        </div>

        <style jsx>{`
          .input-line-container {
            display: flex;
            align-items: center;
            padding: 0.75rem 0;
            cursor: text;
          }

          .prompt-wrapper {
            display: flex;
            align-items: center;
            flex-shrink: 0;
            font-family: 'JetBrains Mono', monospace;
            font-size: 0.9rem;
          }

          .prompt-user {
            color: #50fa7b;
            text-shadow: 0 0 5px rgba(80, 250, 123, 0.5);
          }

          .prompt-separator {
            color: #f8f8f2;
          }

          .prompt-path {
            color: #8be9fd;
            text-shadow: 0 0 5px rgba(139, 233, 253, 0.5);
          }

          .prompt-dollar {
            color: #f8f8f2;
            margin: 0 0.5rem;
          }

          .input-wrapper {
            flex: 1;
            display: flex;
            align-items: center;
            position: relative;
          }

          .terminal-input {
            width: 100%;
            background: transparent;
            border: none;
            outline: none;
            color: #f8f8f2;
            font-family: 'JetBrains Mono', monospace;
            font-size: 16px; /* 16px prevents iOS zoom */
            caret-color: #4af626;
            text-shadow: 0 0 3px rgba(74, 246, 38, 0.3);
            /* Prevent iOS styling */
            -webkit-appearance: none;
            border-radius: 0;
          }

          .terminal-input:disabled {
            color: rgba(248, 248, 242, 0.5);
          }

          .terminal-input::placeholder {
            color: rgba(248, 248, 242, 0.3);
          }

          .blinking-cursor {
            color: #4af626;
            animation: blink 1s step-end infinite;
            text-shadow: 0 0 5px rgba(74, 246, 38, 0.8);
            font-size: 0.9rem;
          }

          @keyframes blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0; }
          }

          .processing {
            display: flex;
            gap: 2px;
            color: #ffb86c;
          }

          .dot {
            animation: pulse 1.5s infinite;
          }

          .dot:nth-child(2) {
            animation-delay: 0.2s;
          }

          .dot:nth-child(3) {
            animation-delay: 0.4s;
          }

          @keyframes pulse {
            0%, 100% { opacity: 0.3; }
            50% { opacity: 1; }
          }
        `}</style>
      </div>
    );
  }
));
