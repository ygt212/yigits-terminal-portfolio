'use client';

// ============================================
// HISTORY DISPLAY - Command history renderer
// Maps history items with proper OutputType styling
// ============================================

import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TypeAnimation } from 'react-type-animation';
import type { HistoryItem, OutputLine as OutputLineType } from '@/types';

interface HistoryDisplayProps {
  history: HistoryItem[];
}

// Color mapping based on OutputType
const OUTPUT_COLORS: Record<string, string> = {
  text: '#4af626',      // Matrix Green
  error: '#ff5555',     // Red
  success: '#50fa7b',   // Bright Green
  warning: '#ffb86c',   // Retro Amber
  info: '#8be9fd',      // Cyan
  ascii: '#4af626',     // Matrix Green
  link: '#bd93f9',      // Purple
  component: '#4af626', // Matrix Green
};

// NOTE: Scroll is handled by useTerminal hook (single source of truth)
export const HistoryDisplay = memo(function HistoryDisplay({ history }: HistoryDisplayProps) {
  return (
    <div className="history-container">
      <AnimatePresence mode="popLayout">
        {history.map((item) => (
          <HistoryEntry key={item.id} item={item} />
        ))}
      </AnimatePresence>

    </div>
  );
});

// ============================================
// HISTORY ENTRY - Single command + output
// ============================================

interface HistoryEntryProps {
  item: HistoryItem;
}

const HistoryEntry = memo(function HistoryEntry({ item }: HistoryEntryProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.15 }}
      className="history-entry"
    >
      {/* Command Input Display */}
      <div className="command-line">
        <span className="prompt">guest@portfolio</span>
        <span className="separator">:</span>
        <span className="path">~</span>
        <span className="dollar">$</span>
        <span className="command">{item.input}</span>
      </div>

      {/* Command Output */}
      {item.output.length > 0 && (
        <div className="output-block">
          {item.output.map((line, lineIndex) => (
            <OutputLine key={`${item.id}-${lineIndex}`} line={line} />
          ))}
        </div>
      )}
    </motion.div>
  );
});

// ============================================
// OUTPUT LINE - Single output line renderer
// ============================================

interface OutputLineProps {
  line: OutputLineType;
}

const OutputLine = memo(function OutputLine({ line }: OutputLineProps) {
  const color = OUTPUT_COLORS[line.type] || OUTPUT_COLORS.text;
  const isLink = line.type === 'link';
  const isAscii = line.type === 'ascii';

  // Handle link clicks
  if (isLink && line.metadata?.url) {
    return (
      <a
        href={line.metadata.url as string}
        target="_blank"
        rel="noopener noreferrer"
        className="output-link"
        style={{ color }}
      >
        {line.content}
      </a>
    );
  }

  // ASCII art with pre formatting (No typing animation for ASCII to prevent layout shift)
  if (isAscii) {
    return (
      <pre className="output-ascii" style={{ color }}>
        {line.content}
      </pre>
    );
  }

  // Default text output with Typing Animation
  // Only animate if content length < 200 to act snappy, otherwise instant
  const shouldAnimate = line.content.length < 200;

  return (
    <div className="output-text" style={{ color }}>
      {shouldAnimate ? (
        <TypeAnimation
          sequence={[line.content]}
          wrapper="span"
          speed={90}
          cursor={false}
          style={{ whiteSpace: 'pre-wrap', display: 'inline-block' }}
        />
      ) : (
        <span>{line.content}</span>
      )}
    </div>
  );
});
