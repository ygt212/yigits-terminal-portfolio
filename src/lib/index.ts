// ============================================
// LIB INDEX - Export all library functions
// ============================================

export { commandRegistry, text, error, success, info, warning, ascii, link, ok, fail } from './command-registry';
export { registerBuiltInCommands } from './commands';

// Note: file-system.ts is server-only and should not be exported here
// It uses Node.js 'fs' module which is not available in client-side code
// Import it directly in Server Components if needed
