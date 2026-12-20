import { Menu } from 'lucide-react';

export function Topbar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-20 h-[72px] px-4 lg:px-7 flex items-center justify-between border-b border-border-subtle bg-canvas-alt/80 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="lg:hidden h-10 w-10 rounded-md border border-border bg-surface-base flex items-center justify-center text-text-secondary hover:text-text-primary"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <div className="text-sm font-semibold text-text-primary">Hi, Dhanush</div>
          <div className="text-xs text-text-secondary">Let&apos;s keep your systems healthy</div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono border border-border bg-surface-base text-text-secondary">
          v1.0
        </span>
      </div>
    </header>
  );
}
