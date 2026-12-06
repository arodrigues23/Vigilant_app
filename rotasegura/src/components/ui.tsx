import type { ReactNode } from 'react';
import { SIMULATION_NOTICE } from '../data/seed';
import { SEVERITY_LABEL, STATUS_LABEL } from '../services/incidentService';
import type { IncidentCategory, IncidentStatus, Severity } from '../types';
import { SEVERITY_COLOR } from './theme';
import { AlertIcon, CarIcon, FireIcon, MedicalIcon, ReportIcon, UsersIcon, XIcon } from './Icons';

const STATUS_CLASS: Record<IncidentStatus, string> = {
  active: 'text-alert',
  in_progress: 'text-warn',
  resolved: 'text-muted',
};

export function StatusBadge({ status }: { status: IncidentStatus }) {
  return (
    <span className={`text-[11px] font-bold tracking-wider uppercase ${STATUS_CLASS[status]}`} data-testid="status-badge">
      {STATUS_LABEL[status]}
    </span>
  );
}

export function SeverityBadge({ severity, label }: { severity: Severity; label?: string }) {
  return (
    <span
      className="rounded px-2 py-0.5 text-[10px] font-extrabold tracking-wider uppercase"
      style={{ background: `${SEVERITY_COLOR[severity]}26`, color: SEVERITY_COLOR[severity], border: `1px solid ${SEVERITY_COLOR[severity]}66` }}
    >
      {label ?? `Prioridade ${SEVERITY_LABEL[severity]}`}
    </span>
  );
}

export function CategoryIcon({ category, size = 18 }: { category: IncidentCategory; size?: number }) {
  switch (category) {
    case 'fire':
      return <FireIcon size={size} />;
    case 'medical':
      return <MedicalIcon size={size} />;
    case 'traffic_hazard':
      return <CarIcon size={size} />;
    case 'crowd':
      return <UsersIcon size={size} />;
    case 'risk_zone':
      return <ReportIcon size={size} />;
    default:
      return <AlertIcon size={size} />;
  }
}

export function SimulationNotice({ compact = false }: { compact?: boolean }) {
  return (
    <p
      role="note"
      className={`border-warn/30 bg-warn/10 text-warn rounded-lg border ${compact ? 'px-2 py-1 text-[10px]' : 'px-3 py-2 text-xs'}`}
    >
      ⚠ {SIMULATION_NOTICE}
    </p>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-black/70 sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="bg-panel border-line max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-2xl border p-5 sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="text-muted hover:text-white">
            <XIcon />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ScoreRing({ score }: { score: number }) {
  const color = score >= 75 ? '#3ddc97' : score >= 50 ? '#f5a524' : '#ff3b3b';
  return (
    <div
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
      style={{ border: `3px solid ${color}`, color }}
      aria-label={`Pontuação de segurança ${score} de 100`}
    >
      {score}
    </div>
  );
}
