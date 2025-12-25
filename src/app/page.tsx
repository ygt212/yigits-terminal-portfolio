// ============================================
// HOME PAGE - Main Terminal Interface
// ============================================

import { TerminalLayout, TerminalWindow } from '@/components';

export default function Home() {
  return (
    <TerminalLayout>
      <div className="min-h-screen w-full flex flex-col justify-center py-8">
        {/* Terminal Window */}
        <TerminalWindow />

        {/* Footer */}
        <footer className="text-center mt-8 text-[#4a6b4a] text-xs font-mono">
          <p className="mb-1">
            © {new Date().getFullYear()} Yiğit. Built with Next.js & TypeScript.
          </p>
          <p className="text-[#3a5a3a]">
            Otomatik tamamlama için <kbd className="px-1 py-0.5 bg-[#1a1a1a] rounded text-terminal-green-dim">Tab</kbd> •
            Geçmiş için <kbd className="px-1 py-0.5 bg-[#1a1a1a] rounded text-terminal-green-dim ml-1">↑↓</kbd>
          </p>
        </footer>
      </div>
    </TerminalLayout>
  );
}
