'use client';

// ============================================
// useTerminal Hook - Terminal State Management
// Manages input, history, and command execution
// ============================================

import { useReducer, useCallback, useRef, useEffect, useState } from 'react';
import type { TerminalState, TerminalAction, HistoryItem, OutputLine } from '@/types';
import { commandRegistry } from '@/lib/command-registry';
import '@/lib/commands'; // Register built-in commands

// ============================================
// INITIAL STATE
// ============================================

const initialState: TerminalState = {
    history: [],
    currentInput: '',
    isProcessing: false,
    commandHistoryIndex: -1,
    inputHistory: []
};

// ============================================
// REDUCER
// ============================================

function terminalReducer(state: TerminalState, action: TerminalAction): TerminalState {
    switch (action.type) {
        case 'SET_INPUT':
            return {
                ...state,
                currentInput: action.payload,
                commandHistoryIndex: -1 // Reset history navigation
            };

        case 'EXECUTE_COMMAND':
            return {
                ...state,
                history: [...state.history, action.payload],
                currentInput: '',
                commandHistoryIndex: -1,
                inputHistory: [action.payload.input, ...state.inputHistory].slice(0, 50) // Keep last 50
            };

        case 'CLEAR_HISTORY':
            return {
                ...state,
                history: []
            };

        case 'SET_PROCESSING':
            return {
                ...state,
                isProcessing: action.payload
            };

        case 'NAVIGATE_HISTORY': {
            const { inputHistory, commandHistoryIndex } = state;

            if (inputHistory.length === 0) return state;

            let newIndex: number;

            if (action.payload === 'up') {
                newIndex = Math.min(commandHistoryIndex + 1, inputHistory.length - 1);
            } else {
                newIndex = Math.max(commandHistoryIndex - 1, -1);
            }

            return {
                ...state,
                commandHistoryIndex: newIndex,
                currentInput: newIndex === -1 ? '' : inputHistory[newIndex]
            };
        }

        default:
            return state;
    }
}

// ============================================
// HOOK
// ============================================

export interface UseTerminalOptions {
    onCommand?: (input: string) => void;
    playSound?: (type: 'type' | 'enter' | 'error') => void;
    setIsMuted?: (muted: boolean) => void;
}

export function useTerminal(options: UseTerminalOptions = {}) {
    const [state, dispatch] = useReducer(terminalReducer, initialState);
    const inputRef = useRef<HTMLInputElement>(null);

    // Easter Egg States
    const [isMatrixMode, setIsMatrixMode] = useState(false);
    const [isCrashing, setIsCrashing] = useState(false);
    const [isGodMode, setIsGodMode] = useState(false);

    // Crack Game States
    const [gameMode, setGameMode] = useState<'OFF' | 'CRACK'>('OFF');
    const [targetNode, setTargetNode] = useState(0);
    const [attemptsLeft, setAttemptsLeft] = useState(7);

    // Cache content for auto-completion
    const [contentCache, setContentCache] = useState<{ projects: string[] }>({ projects: [] });

    // Load content for auto-completion
    useEffect(() => {
        const loadContent = async () => {
            try {
                const { listContent } = await import('@/app/actions');
                const data = await listContent();
                setContentCache({
                    projects: data.projects.map(p => p.slug)
                });
            } catch (error) {
                console.error('Failed to load content for auto-completion', error);
            }
        };
        loadContent();
    }, []);

    // Generate unique ID for history items
    const generateId = useCallback(() => {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }, []);

    // Set input value
    const setInput = useCallback((value: string) => {
        dispatch({ type: 'SET_INPUT', payload: value });
    }, []);

    // Execute a command
    const executeCommand = useCallback(async (rawInput: string) => {
        const trimmedInput = rawInput.trim();

        if (!trimmedInput) return;

        // ========== CRACK GAME MODE ==========
        if (gameMode === 'CRACK') {
            const lowerInput = trimmedInput.toLowerCase();

            // Exit game commands
            if (lowerInput === 'exit' || lowerInput === 'quit') {
                setGameMode('OFF');
                const item: HistoryItem = {
                    id: generateId(),
                    timestamp: new Date(),
                    input: trimmedInput,
                    output: [
                        { type: 'warning', content: '🔌 Bağlantı manuel olarak kesildi.' },
                        { type: 'info', content: '👻 İz bırakılmadı. Güvende olabilirsiniz...' }
                    ],
                    exitCode: 0
                };
                dispatch({ type: 'EXECUTE_COMMAND', payload: item });
                return;
            }

            // Parse guess
            const guess = parseInt(trimmedInput, 10);

            if (isNaN(guess)) {
                const item: HistoryItem = {
                    id: generateId(),
                    timestamp: new Date(),
                    input: trimmedInput,
                    output: [
                        { type: 'error', content: '⚠ HATA: Geçersiz Protokol.' },
                        { type: 'warning', content: 'Sadece sayısal veri (Integer) gönderin.' }
                    ],
                    exitCode: 1
                };
                dispatch({ type: 'EXECUTE_COMMAND', payload: item });
                return;
            }

            // Check guess
            if (guess === targetNode) {
                // WIN!
                setGameMode('OFF');
                options.playSound?.('enter');
                const item: HistoryItem = {
                    id: generateId(),
                    timestamp: new Date(),
                    input: trimmedInput,
                    output: [
                        { type: 'success', content: '' },
                        { type: 'success', content: '🔓 EŞLEŞME DOĞRULANDI!' },
                        { type: 'success', content: 'Payload Yükleniyor... %100' },
                        { type: 'success', content: '' },
                        { type: 'success', content: '✅ ERİŞİM İZNİ: ROOT' },
                        { type: 'info', content: 'Tebrikler! Sistemi kırdınız.' },
                        { type: 'success', content: '' }
                    ],
                    exitCode: 0
                };
                dispatch({ type: 'EXECUTE_COMMAND', payload: item });
                return;
            }

            // Wrong guess
            const newAttempts = attemptsLeft - 1;
            setAttemptsLeft(newAttempts);

            if (newAttempts <= 0) {
                // LOSE!
                setGameMode('OFF');
                options.playSound?.('error');
                const item: HistoryItem = {
                    id: generateId(),
                    timestamp: new Date(),
                    input: trimmedInput,
                    output: [
                        { type: 'error', content: '' },
                        { type: 'error', content: '⛔ ALARM: Saldırı Tespit Edildi!' },
                        { type: 'error', content: 'Sistem kendini kilitledi.' },
                        { type: 'error', content: '🚨 IP adresiniz kara listeye alındı.' },
                        { type: 'error', content: '' },
                        { type: 'info', content: `[BİLGİ]: Doğru PIN: ${targetNode}` },
                        { type: 'error', content: '' }
                    ],
                    exitCode: 1
                };
                dispatch({ type: 'EXECUTE_COMMAND', payload: item });
                return;
            }

            // Hint for next guess
            const hint = guess < targetNode
                ? '❗ BAŞARISIZ: Paket Boyutu Yetersiz (Underflow). Daha YÜKSEK bir değer deneyin.'
                : '❗ BAŞARISIZ: Voltaj Aşımı Tespit Edildi (Overflow). Daha DÜŞÜK bir değer deneyin.';

            const item: HistoryItem = {
                id: generateId(),
                timestamp: new Date(),
                input: trimmedInput,
                output: [
                    { type: 'error', content: hint },
                    { type: 'warning', content: `🛡️ Kalan Deneme: ${newAttempts}` }
                ],
                exitCode: 1
            };
            dispatch({ type: 'EXECUTE_COMMAND', payload: item });
            return;
        }
        // ========== END CRACK GAME MODE ==========

        // Handle client-side only commands (audio control)
        if (trimmedInput === 'mute') {
            options.setIsMuted?.(true);
            const item: HistoryItem = {
                id: generateId(),
                timestamp: new Date(),
                input: trimmedInput,
                output: [{ type: 'info', content: '🔇 Ses efektleri kapatıldı.' }],
                exitCode: 0
            };
            dispatch({ type: 'EXECUTE_COMMAND', payload: item });
            return;
        }

        if (trimmedInput === 'unmute') {
            options.setIsMuted?.(false);
            const item: HistoryItem = {
                id: generateId(),
                timestamp: new Date(),
                input: trimmedInput,
                output: [{ type: 'success', content: '🔊 Ses efektleri açıldı.' }],
                exitCode: 0
            };
            dispatch({ type: 'EXECUTE_COMMAND', payload: item });
            options.playSound?.('enter'); // Play sound immediately to confirm
            return;
        }

        dispatch({ type: 'SET_PROCESSING', payload: true });
        options.onCommand?.(trimmedInput);

        try {
            const result = await commandRegistry.execute(trimmedInput, state.history);

            if (result.clearHistory) {
                dispatch({ type: 'CLEAR_HISTORY' });

                // If clear was executed, still add a minimal entry
                if (trimmedInput.toLowerCase() !== 'clear' &&
                    trimmedInput.toLowerCase() !== 'cls' &&
                    trimmedInput.toLowerCase() !== 'c') {
                    const historyItem: HistoryItem = {
                        id: generateId(),
                        timestamp: new Date(),
                        input: trimmedInput,
                        output: result.output,
                        exitCode: result.exitCode
                    };
                    dispatch({ type: 'EXECUTE_COMMAND', payload: historyItem });
                }
            } else {
                const historyItem: HistoryItem = {
                    id: generateId(),
                    timestamp: new Date(),
                    input: trimmedInput,
                    output: result.output,
                    exitCode: result.exitCode
                };
                dispatch({ type: 'EXECUTE_COMMAND', payload: historyItem });
            }

            // Play error sound if command failed
            if (result.exitCode !== 0) {
                options.playSound?.('error');
            }
        } catch (error) {
            const errorOutput: OutputLine[] = [{
                type: 'error',
                content: `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`
            }];

            const historyItem: HistoryItem = {
                id: generateId(),
                timestamp: new Date(),
                input: trimmedInput,
                output: errorOutput,
                exitCode: 1
            };

            dispatch({ type: 'EXECUTE_COMMAND', payload: historyItem });
            options.playSound?.('error');
        } finally {
            dispatch({ type: 'SET_PROCESSING', payload: false });
            // Auto-focus input after command execution with retry
            const focusWithRetry = () => {
                inputRef.current?.focus();
                // Double-check focus after a short delay
                setTimeout(() => inputRef.current?.focus(), 100);
            };
            setTimeout(focusWithRetry, 0);
        }
    }, [state.history, generateId, options]);

    // Handle Tab Completion
    const handleTabCompletion = useCallback((input: string) => {
        const parts = input.split(' ');

        // 1. Command Completion
        if (parts.length === 1) {
            const cmdInput = parts[0].toLowerCase();
            const allCommands = commandRegistry.getAll();
            const matches = allCommands
                .filter(cmd => cmd.name.startsWith(cmdInput) || cmd.aliases?.some(a => a.startsWith(cmdInput)))
                .map(cmd => cmd.name); // Prefer main name

            // Deduplicate
            const uniqueMatches = Array.from(new Set(matches));

            if (uniqueMatches.length === 1) {
                setInput(uniqueMatches[0] + ' ');
            }
            return;
        }

        // 2. File/Path Completion (for cat, ls, etc.)
        const cmd = parts[0].toLowerCase();
        const arg = parts.slice(1).join(' '); // Allow spaces in remaining part handling, though simplistic here

        if (['cat', 'ls', 'view', 'read'].includes(cmd)) {
            // Check cache
            const possiblePaths = [
                ...contentCache.projects.map(p => `projects/${p}`)
            ];

            const matches = possiblePaths.filter(path => path.startsWith(arg));

            if (matches.length === 1) {
                setInput(`${cmd} ${matches[0]}`);
            } else if (matches.length > 1) {
                // Find common prefix? For now just take the first one if it's a very specific match
                // Or do nothing if ambiguous
            }
        }
    }, [contentCache, setInput]);

    // Handle keyboard navigation
    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        // Play typing sound on any key except modifiers (including Backspace/Delete)
        if (!e.ctrlKey && !e.altKey && !e.metaKey && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete')) {
            options.playSound?.('type');
        }

        switch (e.key) {
            case 'Tab':
                e.preventDefault();
                handleTabCompletion(state.currentInput);
                break;
            case 'ArrowUp':
                e.preventDefault();
                dispatch({ type: 'NAVIGATE_HISTORY', payload: 'up' });
                break;
            case 'ArrowDown':
                e.preventDefault();
                dispatch({ type: 'NAVIGATE_HISTORY', payload: 'down' });
                break;
            case 'Enter':
                e.preventDefault();
                executeCommand(state.currentInput);
                options.playSound?.('enter');
                break;
            case 'c':
                if (e.ctrlKey) {
                    e.preventDefault();
                    setInput('');
                    dispatch({ type: 'SET_INPUT', payload: '' });
                }
                break;
            case 'l':
                if (e.ctrlKey) {
                    e.preventDefault();
                    dispatch({ type: 'CLEAR_HISTORY' });
                }
                break;
        }
    }, [state.currentInput, executeCommand, setInput, options, handleTabCompletion, state.history]); // Add state.history for safety if needed

    // Focus input on mount and click
    const focusInput = useCallback(() => {
        inputRef.current?.focus();
    }, []);

    // Auto-scroll to bottom when history changes
    useEffect(() => {
        const terminal = document.getElementById('terminal-output');
        if (terminal) {
            terminal.scrollTop = terminal.scrollHeight;
        }
    }, [state.history]);

    // Show welcome message on mount
    useEffect(() => {
        // Only run welcome if history is empty
        if (state.history.length === 0) {
            executeCommand('welcome');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Start Crack Game
    const startCrackGame = useCallback(() => {
        const target = Math.floor(Math.random() * 100) + 1;
        setTargetNode(target);
        setAttemptsLeft(7);
        setGameMode('CRACK');
    }, []);

    return {
        // State
        history: state.history,
        currentInput: state.currentInput,
        isProcessing: state.isProcessing,

        // Easter Egg States
        isMatrixMode,
        isCrashing,
        isGodMode,

        // Game States
        gameMode,
        attemptsLeft,

        // Easter Egg Actions
        toggleMatrix: () => setIsMatrixMode(prev => !prev),
        triggerCrash: () => setIsCrashing(true),
        enableGodMode: () => setIsGodMode(true),

        // Game Actions
        startCrackGame,

        // Actions
        setInput,
        executeCommand,
        handleKeyDown,
        focusInput,

        // Refs
        inputRef
    };
}
