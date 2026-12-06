import { useEffect, useState } from 'react';
import { BottomNav } from '../components/AppShell';
import { AlertIcon, ArrowLeftIcon, CheckIcon, PlayIcon, ShareIcon, ShieldIcon, UsersIcon } from '../components/Icons';
import { SosModal } from '../components/SosModal';
import { SeverityBadge, SimulationNotice, StatusBadge } from '../components/ui';
import { CATEGORY_LABEL, FLOW_LABEL, canTransition, elapsedLabel, shareText } from '../services/incidentService';
import { useApp } from '../state/AppContext';

const LOG_DOT: Record<string, string> = { report: '#9aa3b2', dispatch: '#9aa3b2', update: '#2f6bff', system: '#f5a524', status: '#ff7a1a' };

export function IncidentDetailScreen({ id }: { id: string }) {
  const { state, dispatch } = useApp();
  const incident = state.incidents.find((i) => i.id === id);
  const [now, setNow] = useState(() => new Date());
  const [sosOpen, setSosOpen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!incident) {
    return (
      <div className="mx-auto max-w-md p-6">
        <p className="mb-4">Ocorrência não encontrada.</p>
        <button type="button" className="text-brand" onClick={() => dispatch({ type: 'NAVIGATE', view: { name: 'reports' } })}>
          Voltar para ocorrências
        </button>
      </div>
    );
  }

  const following = state.followedIncidentIds.includes(incident.id);
  const open = incident.status !== 'resolved';

  const share = async () => {
    const text = shareText(incident);
    try {
      if (navigator.share) await navigator.share({ title: 'Alerta RotaSegura', text });
      else await navigator.clipboard?.writeText(text);
      dispatch({ type: 'SHOW_TOAST', message: 'Alerta copiado para compartilhar.', tone: 'success' });
    } catch {
      dispatch({ type: 'SHOW_TOAST', message: 'Não foi possível compartilhar.', tone: 'danger' });
    }
  };

  return (
    <div className="bg-ink mx-auto min-h-dvh max-w-md pb-24">
      <header className="border-line sticky top-0 z-[1000] flex items-center justify-between border-b bg-black/80 px-4 py-3 backdrop-blur">
        <button type="button" aria-label="Voltar" onClick={() => dispatch({ type: 'NAVIGATE', view: { name: 'reports' } })}>
          <ArrowLeftIcon />
        </button>
        <div className="flex items-center gap-1.5 font-black tracking-widest">
          <ShieldIcon size={16} className="text-brand" /> VIGILANT
        </div>
        <button type="button" aria-label="Compartilhar alerta" onClick={share}>
          <ShareIcon />
        </button>
      </header>

      <div className="relative flex h-52 items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#1f3b6e_0%,#0b0d12_70%)]">
        <span className="bg-ink/80 text-alert absolute top-3 left-3 rounded px-2 py-0.5 text-[10px] font-bold">● FEED AO VIVO (SIMULADO)</span>
        <span className="bg-ink/80 absolute top-3 right-3 rounded px-2 py-0.5 text-[10px] font-bold">CAM-{incident.code.slice(3)}</span>
        <span className="bg-brand flex h-14 w-14 items-center justify-center rounded-full shadow-[0_0_30px_rgba(47,107,255,.7)]">
          <PlayIcon size={22} />
        </span>
      </div>

      <div className="space-y-4 px-4 pt-4">
        <section className="bg-panel border-line rounded-2xl border p-4">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-xl leading-tight font-bold">{incident.title}</h1>
            <SeverityBadge severity={incident.severity} />
          </div>
          <p className="text-muted mt-1 text-xs">
            {incident.locationLabel} • {CATEGORY_LABEL[incident.category]}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={incident.status} />
            <span className="text-muted text-[11px]">{incident.code}</span>
          </div>
          <div className="border-line mt-4 grid grid-cols-2 gap-3 border-t pt-3">
            <div>
              <div className="text-muted text-[10px] tracking-wider uppercase">Tempo decorrido</div>
              <div className="text-2xl font-bold" data-testid="elapsed">
                {elapsedLabel(incident.reportedAt, now)}
              </div>
            </div>
            <div>
              <div className="text-muted text-[10px] tracking-wider uppercase">Confirmações</div>
              <div className="text-2xl font-bold">{String(incident.verifiedUnits).padStart(2, '0')}</div>
            </div>
          </div>
          <p className="mt-3 text-sm text-white/80">{incident.description}</p>
          <p className="text-muted mt-2 text-[11px]">
            Fluxo de pessoas: {FLOW_LABEL[incident.crowdEstimate]} • Trânsito: {FLOW_LABEL[incident.trafficEstimate]} • Raio: {incident.radiusM}m
          </p>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => dispatch({ type: 'NAVIGATE', view: { name: 'map', avoidIncidentId: incident.id } })}
            className="bg-brand flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold tracking-wider"
          >
            <ArrowLeftIcon size={16} className="rotate-[135deg]" /> ROTA EVITANDO ÁREA
          </button>
          <button
            type="button"
            aria-pressed={following}
            onClick={() => dispatch({ type: 'TOGGLE_FOLLOW', id: incident.id })}
            className="bg-line flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold tracking-wider"
          >
            <UsersIcon size={16} /> {following ? 'ACOMPANHANDO' : 'ACOMPANHAR'}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setSosOpen(true)}
          className="bg-alert flex w-full items-center justify-center gap-2 rounded-full py-4 font-black tracking-wider shadow-[0_8px_30px_rgba(255,59,59,.45)]"
        >
          <AlertIcon /> SOLICITAR S.O.S
        </button>

        {open && (
          <section className="bg-panel border-line rounded-2xl border p-4" aria-label="Ações da ocorrência">
            <h2 className="text-muted mb-2 text-[10px] tracking-wider uppercase">Atualizar ocorrência</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="border-line rounded-lg border px-3 py-1.5 text-xs"
                onClick={() => dispatch({ type: 'CONFIRM_INCIDENT', id: incident.id })}
              >
                <CheckIcon size={12} className="mr-1 inline" /> Confirmar relato
              </button>
              {canTransition(incident.status, 'in_progress') && (
                <button
                  type="button"
                  className="border-warn/50 text-warn rounded-lg border px-3 py-1.5 text-xs"
                  onClick={() => dispatch({ type: 'TRANSITION_STATUS', id: incident.id, to: 'in_progress' })}
                >
                  Marcar em andamento
                </button>
              )}
              <button
                type="button"
                className="border-safe/50 text-safe rounded-lg border px-3 py-1.5 text-xs"
                onClick={() => {
                  dispatch({ type: 'TRANSITION_STATUS', id: incident.id, to: 'resolved', note: 'Encerrada pelo usuário' });
                  dispatch({ type: 'SHOW_TOAST', message: 'Ocorrência encerrada. Zona temporária removida das rotas.', tone: 'success' });
                }}
              >
                Encerrar ocorrência
              </button>
            </div>
          </section>
        )}

        <section className="bg-panel border-line rounded-2xl border p-4">
          <div className="text-muted text-[10px] tracking-wider uppercase">Localização</div>
          <div className="mt-2 flex h-28 items-center justify-center rounded-xl bg-[radial-gradient(circle,#1a2233_0%,#0b0d12_70%)]">
            <span className="h-4 w-4 rounded-full bg-white shadow-[0_0_0_8px_rgba(255,255,255,.15),0_0_20px_#fff]" />
          </div>
          <div className="text-muted mt-2 text-[11px]">
            {incident.location.lat.toFixed(4)}, {incident.location.lng.toFixed(4)} • Precisão simulada: ±{Math.round(incident.radiusM / 10)}m
          </div>
        </section>

        {incident.environmentNote && (
          <section className="bg-panel border-line rounded-2xl border p-4">
            <div className="text-muted text-[10px] tracking-wider uppercase">Ambiente</div>
            <div className="text-warn mt-1 flex items-center gap-1 font-semibold">
              <AlertIcon size={16} /> Risco ambiental
            </div>
            <p className="mt-1 text-sm text-white/80">{incident.environmentNote}</p>
          </section>
        )}

        <section className="bg-panel border-line rounded-2xl border p-4">
          <h2 className="mb-3 text-lg font-bold">Linha do tempo</h2>
          <ol className="space-y-4" aria-label="Linha do tempo da ocorrência">
            {incident.log.map((l, idx) => (
              <li key={l.id} className="flex gap-3">
                <span
                  className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: LOG_DOT[l.kind], boxShadow: idx === incident.log.length - 1 ? `0 0 10px ${LOG_DOT[l.kind]}` : undefined }}
                />
                <div>
                  <div className={`text-sm font-semibold ${idx === incident.log.length - 1 ? 'text-[#ff9b6a]' : ''}`}>{l.title}</div>
                  <div className="text-muted text-[11px]">
                    {new Date(l.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} • {l.detail}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <SimulationNotice compact />
      </div>
      <BottomNav />
      {sosOpen && <SosModal onClose={() => setSosOpen(false)} />}
    </div>
  );
}
