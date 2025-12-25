// ============================================
// TERMINAL PORTFOLIO - TYPE DEFINITIONS
// Contract-First Design for Command System
// ============================================

// ---- Command System Types ----

/**
 * Output types for terminal responses
 */
export type OutputType =
  | 'text'        // Plain text output
  | 'error'       // Error message (red)
  | 'success'     // Success message (green)
  | 'warning'     // Warning message (amber)
  | 'info'        // Info message (cyan)
  | 'ascii'       // ASCII art
  | 'table'       // Tabular data
  | 'link'        // Clickable link
  | 'component';  // React component

/**
 * Single output line from a command
 */
export interface OutputLine {
  type: OutputType;
  content: string;
  metadata?: Record<string, unknown>;
}

/**
 * Result of executing a command
 */
export interface CommandResult {
  output: OutputLine[];
  clearHistory?: boolean;  // For 'clear' command
  exitCode: number;        // 0 = success, non-zero = error
}

/**
 * Command context passed to each command handler
 */
export interface CommandContext {
  args: string[];           // Command arguments
  flags: Record<string, string | boolean>; // --flag or -f options
  rawInput: string;         // Original input string
  history: HistoryItem[];   // Previous command history
}

/**
 * Command handler function signature
 */
export type CommandHandler = (ctx: CommandContext) => CommandResult | Promise<CommandResult>;

/**
 * Command definition for registry
 */
export interface CommandDefinition {
  name: string;
  description: string;
  usage: string;
  aliases?: string[];
  hidden?: boolean;      // If true, won't show in help list
  handler: CommandHandler;
}

// ---- History Types ----

/**
 * Single history entry in the terminal
 */
export interface HistoryItem {
  id: string;
  timestamp: Date;
  input: string;
  output: OutputLine[];
  exitCode: number;
}

// ---- Content/File System Types ----

/**
 * Project data from MDX files
 */
export interface Project {
  slug: string;
  title: string;
  description: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
  date: string;
  content: string;  // MDX content
}

/**
 * About/Bio information
 */
export interface AboutData {
  name: string;
  title: string;
  bio: string[];
  skills: SkillCategory[];
  socials: SocialLink[];
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

// ---- Terminal State Types ----

/**
 * Terminal state managed by useTerminal hook
 */
export interface TerminalState {
  history: HistoryItem[];
  currentInput: string;
  isProcessing: boolean;
  commandHistoryIndex: number;  // For up/down arrow navigation
  inputHistory: string[];       // Previous inputs for navigation
}

/**
 * Actions for terminal state reducer
 */
export type TerminalAction =
  | { type: 'SET_INPUT'; payload: string }
  | { type: 'EXECUTE_COMMAND'; payload: HistoryItem }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'SET_PROCESSING'; payload: boolean }
  | { type: 'NAVIGATE_HISTORY'; payload: 'up' | 'down' };

// ---- File System Types ----

/**
 * Virtual file system entry
 */
export interface FileSystemEntry {
  name: string;
  type: 'file' | 'directory';
  path: string;
  children?: FileSystemEntry[];
  content?: Project | AboutData;
}
