import { NavLink } from 'react-router-dom';
import { Hexagon, LayoutDashboard, Rocket, Server, Siren, X } from 'lucide-react';
import { classNames } from '../../utils/format';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/services', label: 'Services', icon: Server },
  { to: '/deployments', label: 'Deployments', icon: Rocket },
  { to: '/incidents', label: 'Incidents', icon: Siren },
];

export function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-canvas/70 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={classNames(
          'fixed inset-y-0 left-0 z-40 w-64 bg-sidebar border-r border-border-subtle flex flex-col p-4 transition-transform lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between px-2 mb-8">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-brand text-text-inverse flex items-center justify-center shadow-glow">
              <Hexagon className="h-5 w-5" />
            </div>
            <span className="text-xl font-semibold tracking-tight text-text-primary">NexOps</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden h-8 w-8 rounded-md flex items-center justify-center text-text-secondary hover:bg-surface-hover"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-widest text-text-muted px-3 mb-2">
          Operations
        </p>
        <nav className="flex flex-col gap-1" aria-label="Primary">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                classNames(
                  'flex items-center gap-3 h-10 px-3 rounded-md text-sm font-medium transition border',
                  isActive
                    ? 'bg-brand-softer text-text-primary border-border-accent'
                    : 'text-text-secondary border-transparent hover:bg-surface-hover hover:text-text-primary'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto p-3 rounded-lg bg-surface-raised border border-border-subtle">
          <div className="text-xs font-medium text-text-primary">Dhanush</div>
          <div className="text-[11px] text-text-muted font-mono">No-auth demo mode</div>
        </div>
      </aside>
    </>
  );
}
