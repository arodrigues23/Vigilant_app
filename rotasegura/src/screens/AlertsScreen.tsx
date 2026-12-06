import { useMemo } from 'react';
import { AppShell } from '../components/AppShell';
import { SeverityBadge, StatusBadge } from '../components/ui';
import { SEVERITY_COLOR } from '../components/theme';
import { SEVERITY_LABEL } from '../services/incidentService';
import { incidentsToZones } from '../services/routeEngine';
import { useApp } from '../state/AppContext';
import type { RiskLevel } from '../types';

const ORDER: Record<RiskLevel, number> = { critical: 0, high: 1, medium: 2, low: 3 };

export function AlertsScreen() {
  const { state, dispatch } = useApp();
  const zones = useMemo(
    () => [...state.riskZones, ...incidentsToZones(state.incidents)].sort((a, b) => ORDER[a.level] - ORDER[b.level]),
    [state.riskZones, state.incidents],
  );
  const followed = state.incidents.filter((i) => state.followedIncidentIds.includes(i.id));

  return (
    <AppShell>
      <div className="space-y-6 px-4 pt-4 pb-4">
        <section>
          <h1 className="mb-1 text-lg font-bold">Acompanhando</h1>
          {followed.length === 0 ? (
            <p className="text-muted text-sm">Você ainda não acompanha nenhuma ocorrência. Use “Acompanhar” nos detalhes.</p>
          ) : (
            <ul className="space-y-2">
              {followed.map((i) => (
                <li key={i.id}>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'NAVIGATE', view: { name: 'incident', id: i.id } })}
                    className="bg-panel border-line flex w-full items-center justify-between rounded-xl border p-3 text-left"
                  >
                    <span className="text-sm font-semibold">{i.title}</span>
                    <StatusBadge status={i.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="mb-1 text-lg font-bold">Zonas de risco ({zones.length})</h2>
          <p className="text-muted mb-3 text-xs">Zonas históricas e temporárias consideradas pelo motor de rotas seguras.</p>
          <ul className="space-y-2" aria-label="Zonas de risco">
            {zones.map((z) => (
              <li key={z.id}>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'NAVIGATE', view: { name: 'map', focus: z.center } })}
                  className="bg-panel border-line w-full rounded-xl border p-3 text-left"
                  style={{ borderLeft: `4px solid ${SEVERITY_COLOR[z.level]}` }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold">{z.name}</span>
                    <SeverityBadge severity={z.level} label={SEVERITY_LABEL[z.level]} />
                  </div>
                  <p className="text-muted mt-1 text-[11px]">{z.description}</p>
                  <p className="text-muted mt-1 text-[10px]">
                    Raio {z.radiusM}m • atenção {z.attentionRadiusM}m •{' '}
                    {z.source === 'incident' ? 'temporária (ocorrência ativa)' : `${z.recentIncidents} ocorrências/30 dias`}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
