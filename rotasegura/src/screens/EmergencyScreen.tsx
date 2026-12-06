import { useMemo, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { PlusIcon, SearchIcon } from '../components/Icons';
import { ReportIncidentModal } from '../components/ReportIncidentModal';
import { SosModal } from '../components/SosModal';
import { CategoryIcon, StatusBadge } from '../components/ui';
import { SEVERITY_COLOR } from '../components/theme';
import { DEFAULT_ORIGIN } from '../data/seed';
import { formatDistance, haversineM } from '../services/geo';
import { STATUS_LABEL, countByStatus, filterIncidents, relativeLabel } from '../services/incidentService';
import { useApp } from '../state/AppContext';
import type { IncidentStatus } from '../types';

const FILTERS: (IncidentStatus | 'all')[] = ['all', 'active', 'in_progress', 'resolved'];

export function EmergencyScreen() {
  const { state, dispatch } = useApp();
  const [status, setStatus] = useState<IncidentStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);

  const counts = useMemo(() => countByStatus(state.incidents), [state.incidents]);
  const list = useMemo(() => filterIncidents(state.incidents, { status, query }), [state.incidents, status, query]);

  return (
    <AppShell>
      <div className="px-4 pt-4">
        <section className="relative mb-6 flex flex-col items-center rounded-3xl bg-[linear-gradient(180deg,#2f6bff,#1d4fd8)] px-6 pt-6 pb-8 shadow-[0_12px_40px_rgba(47,107,255,.35)]">
          <div className="mb-4 h-1 w-10 rounded-full bg-white/40" />
          <button
            type="button"
            onClick={() => setSosOpen(true)}
            aria-label="Acionar S.O.S"
            className="bg-alert flex h-36 w-36 items-center justify-center rounded-full border-4 border-white/20 text-4xl font-black tracking-wider text-white shadow-[0_0_0_10px_rgba(255,59,59,.25),0_0_40px_rgba(255,59,59,.7)] transition active:scale-95"
          >
            S.O.S
          </button>
          <h1 className="mt-5 text-center text-xl font-black tracking-wider text-white/80 uppercase">Assistência de emergência</h1>
          <p className="text-xs text-white/60">Toque único para alerta crítico (simulado)</p>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            aria-label="Registrar ocorrência"
            className="text-ink absolute -right-1 -bottom-5 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-xl"
          >
            <PlusIcon size={26} />
          </button>
        </section>

        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Ocorrências:</h2>
          <span className="text-safe flex items-center gap-1 text-[11px] font-bold tracking-wider">
            <span className="bg-safe h-2 w-2 animate-pulse rounded-full" /> FEED AO VIVO
          </span>
        </div>

        <div className="mb-3 flex gap-2 overflow-x-auto" role="tablist" aria-label="Filtrar por status">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={status === f}
              onClick={() => setStatus(f)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs ${status === f ? 'border-brand bg-brand/20 text-white' : 'border-line text-muted'}`}
            >
              {f === 'all' ? `Todas (${state.incidents.length})` : `${STATUS_LABEL[f]} (${counts[f]})`}
            </button>
          ))}
        </div>

        <label className="bg-panel border-line mb-3 flex items-center gap-2 rounded-xl border px-3">
          <SearchIcon size={16} className="text-muted" />
          <input
            aria-label="Buscar ocorrência"
            className="w-full bg-transparent py-2.5 text-sm outline-none"
            placeholder="Buscar por título, local ou código"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <ul className="space-y-2 pb-4" aria-label="Lista de ocorrências">
          {list.map((i) => (
            <li key={i.id}>
              <button
                type="button"
                onClick={() => dispatch({ type: 'NAVIGATE', view: { name: 'incident', id: i.id } })}
                className={`bg-panel border-line flex w-full items-center gap-3 rounded-2xl border p-3 text-left ${i.status === 'resolved' ? 'opacity-60' : ''}`}
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: `${SEVERITY_COLOR[i.severity]}22`, color: SEVERITY_COLOR[i.severity] }}
                >
                  <CategoryIcon category={i.category} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{i.title}</span>
                  <span className="text-muted block truncate text-[11px]">
                    {formatDistance(haversineM(DEFAULT_ORIGIN, i.location))} • {i.locationLabel}
                  </span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <StatusBadge status={i.status} />
                  <span className="text-muted text-[10px]">{relativeLabel(i.reportedAt)}</span>
                </span>
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="text-muted py-6 text-center text-sm">Nenhuma ocorrência para este filtro.</li>}
        </ul>
      </div>
      {reportOpen && <ReportIncidentModal onClose={() => setReportOpen(false)} />}
      {sosOpen && <SosModal onClose={() => setSosOpen(false)} />}
    </AppShell>
  );
}
