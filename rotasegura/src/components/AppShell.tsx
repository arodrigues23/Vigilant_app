import { useState, type ReactNode } from 'react';
import { useApp } from '../state/AppContext';
import type { View } from '../state/appReducer';
import { BellIcon, HomeIcon, MenuIcon, ReportIcon, SearchIcon, ShieldIcon, UserIcon } from './Icons';
import { SosModal } from './SosModal';

const TABS: { view: View['name']; label: string; icon: typeof HomeIcon }[] = [
  { view: 'map', label: 'Mapa', icon: HomeIcon },
  { view: 'reports', label: 'Ocorrências', icon: ReportIcon },
  { view: 'alerts', label: 'Alertas', icon: BellIcon },
  { view: 'profile', label: 'Perfil', icon: UserIcon },
];

export function Header({ onSearch }: { onSearch?: () => void }) {
  const { dispatch } = useApp();
  const [sosOpen, setSosOpen] = useState(false);
  return (
    <header className="border-line bg-ink/95 sticky top-0 z-[1000] flex items-center justify-between border-b px-4 py-3 backdrop-blur">
      <button type="button" aria-label="Menu" onClick={() => dispatch({ type: 'NAVIGATE', view: { name: 'profile' } })} className="text-muted">
        <MenuIcon />
      </button>
      <div className="flex items-center gap-1.5 text-lg font-black tracking-widest">
        <ShieldIcon size={18} className="text-brand" /> VIGILANT
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setSosOpen(true)}
          className="bg-alert rounded-full px-3 py-1 text-xs font-black tracking-wider text-white shadow-[0_0_16px_rgba(255,59,59,.6)]"
        >
          ✱ S.O.S
        </button>
        <button type="button" aria-label="Buscar" onClick={onSearch} className="text-muted">
          <SearchIcon />
        </button>
      </div>
      {sosOpen && <SosModal onClose={() => setSosOpen(false)} />}
    </header>
  );
}

export function BottomNav() {
  const { state, dispatch } = useApp();
  const current = state.view.name === 'incident' ? 'reports' : state.view.name;
  return (
    <nav aria-label="Navegação principal" className="border-line bg-panel/95 fixed inset-x-0 bottom-0 z-[1000] mx-auto max-w-md border-t backdrop-blur">
      <ul className="flex justify-around py-2">
        {TABS.map(({ view, label, icon: Icon }) => {
          const active = current === view;
          return (
            <li key={view}>
              <button
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => dispatch({ type: 'NAVIGATE', view: { name: view } as View })}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-4 py-1.5 text-[11px] ${
                  active ? 'bg-line text-white' : 'text-muted'
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AppShell({ children, onSearch }: { children: ReactNode; onSearch?: () => void }) {
  return (
    <div className="bg-ink mx-auto flex min-h-dvh max-w-md flex-col pb-20">
      <Header onSearch={onSearch} />
      <main className="flex-1">{children}</main>
      <BottomNav />
    </div>
  );
}
