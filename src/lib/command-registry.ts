// ============================================
// COMMAND REGISTRY - Modular Command Pattern
// Scalable registry without if/else blocks
// ============================================

import type {
    CommandDefinition,
    CommandHandler,
    CommandContext,
    CommandResult,
    OutputLine
} from '@/types';

/**
 * Command Registry - Singleton pattern for managing terminal commands
 * Each command is modular and self-contained
 */
class CommandRegistry {
    private commands: Map<string, CommandDefinition> = new Map();
    private aliases: Map<string, string> = new Map();

    /**
     * Register a new command
     */
    register(definition: CommandDefinition): void {
        this.commands.set(definition.name, definition);

        // Register aliases
        if (definition.aliases) {
            definition.aliases.forEach(alias => {
                this.aliases.set(alias, definition.name);
            });
        }
    }

    /**
     * Get a command by name or alias
     */
    get(nameOrAlias: string): CommandDefinition | undefined {
        const name = this.aliases.get(nameOrAlias) || nameOrAlias;
        return this.commands.get(name);
    }

    /**
     * Check if a command exists
     */
    has(nameOrAlias: string): boolean {
        const name = this.aliases.get(nameOrAlias) || nameOrAlias;
        return this.commands.has(name);
    }

    /**
     * Get all registered commands
     */
    getAll(): CommandDefinition[] {
        return Array.from(this.commands.values());
    }

    /**
     * Execute a command by parsing input
     */
    async execute(rawInput: string, history: CommandContext['history']): Promise<CommandResult> {
        const parsed = this.parseInput(rawInput);

        if (!parsed.command) {
            return {
                output: [],
                exitCode: 0
            };
        }

        const definition = this.get(parsed.command);

        if (!definition) {
            return {
                output: [{
                    type: 'error',
                    content: `Komut bulunamadı: ${parsed.command}. Mevcut komutlar için 'help' yazın.`
                }],
                exitCode: 127
            };
        }

        const context: CommandContext = {
            args: parsed.args,
            flags: parsed.flags,
            rawInput,
            history
        };

        try {
            return await definition.handler(context);
        } catch (error) {
            return {
                output: [{
                    type: 'error',
                    content: `Error executing '${parsed.command}': ${error instanceof Error ? error.message : 'Unknown error'}`
                }],
                exitCode: 1
            };
        }
    }

    /**
     * Parse raw input into command, args, and flags
     * Supports: command arg1 arg2 --flag=value -f
     */
    private parseInput(input: string): {
        command: string;
        args: string[];
        flags: Record<string, string | boolean>;
    } {
        const trimmed = input.trim();
        if (!trimmed) {
            return { command: '', args: [], flags: {} };
        }

        const tokens = this.tokenize(trimmed);
        const command = tokens[0]?.toLowerCase() || '';
        const args: string[] = [];
        const flags: Record<string, string | boolean> = {};

        for (let i = 1; i < tokens.length; i++) {
            const token = tokens[i];

            if (token.startsWith('--')) {
                // Long flag: --flag=value or --flag
                const [key, value] = token.slice(2).split('=');
                flags[key] = value || true;
            } else if (token.startsWith('-') && token.length === 2) {
                // Short flag: -f
                flags[token.slice(1)] = true;
            } else {
                args.push(token);
            }
        }

        return { command, args, flags };
    }

    /**
     * Tokenize input string, respecting quotes
     */
    private tokenize(input: string): string[] {
        const tokens: string[] = [];
        let current = '';
        let inQuote = false;
        let quoteChar = '';

        for (const char of input) {
            if ((char === '"' || char === "'") && !inQuote) {
                inQuote = true;
                quoteChar = char;
            } else if (char === quoteChar && inQuote) {
                inQuote = false;
                quoteChar = '';
            } else if (char === ' ' && !inQuote) {
                if (current) {
                    tokens.push(current);
                    current = '';
                }
            } else {
                current += char;
            }
        }

        if (current) {
            tokens.push(current);
        }

        return tokens;
    }
}

// Singleton instance
export const commandRegistry = new CommandRegistry();

// ============================================
// HELPER FUNCTIONS FOR COMMAND CREATION
// ============================================

/**
 * Create a simple text output
 */
export function text(content: string): OutputLine {
    return { type: 'text', content };
}

/**
 * Create an error output
 */
export function error(content: string): OutputLine {
    return { type: 'error', content };
}

/**
 * Create a success output
 */
export function success(content: string): OutputLine {
    return { type: 'success', content };
}

/**
 * Create an info output
 */
export function info(content: string): OutputLine {
    return { type: 'info', content };
}

/**
 * Create a warning output
 */
export function warning(content: string): OutputLine {
    return { type: 'warning', content };
}

/**
 * Create ASCII art output
 */
export function ascii(content: string): OutputLine {
    return { type: 'ascii', content };
}

/**
 * Create a link output
 */
export function link(content: string, url: string): OutputLine {
    return { type: 'link', content, metadata: { url } };
}

/**
 * Quickly create a successful command result
 */
export function ok(...lines: OutputLine[]): CommandResult {
    return { output: lines, exitCode: 0 };
}

/**
 * Quickly create a failed command result
 */
export function fail(...lines: OutputLine[]): CommandResult {
    return { output: lines, exitCode: 1 };
}
