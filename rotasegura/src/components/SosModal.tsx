import { useState } from 'react';
import { DEFAULT_ORIGIN } from '../data/seed';
import { createIncident } from '../services/incidentService';
import { useApp } from '../state/AppContext';
import { Modal } from './ui';

const CHANNELS = [
  { label: 'Polícia Militar', number: '190' },
  { label: 'SAMU', number: '192' },
  { label: 'Bombeiros', number: '193' },
];

/**
 * Fluxo de S.O.S: confirma intenção (evita acionamento acidental), registra uma
 * ocorrência crítica na posição simulada e SEMPRE direciona aos canais oficiais.
 */
export function SosModal({ onClose }: { onClose: () => void }) {
  const { dispatch } = useApp();
  const [sent, setSent] = useState(false);

  const confirm = () => {
    const incident = createIncident(
      {
        title: 'Pedido de S.O.S do usuário',
        category: 'sos',
        severity: 'critical',
        location: DEFAULT_ORIGIN,
        locationLabel: 'Minha localização (simulada)',
        description: 'Pedido de ajuda emitido pelo botão S.O.S (simulação acadêmica).',
        crowdEstimate: 'medium',
        trafficEstimate: 'medium',
      },
      new Date(),
    );
    dispatch({ type: 'ADD_INCIDENT', incident });
    dispatch({ type: 'SHOW_TOAST', message: 'Alerta S.O.S registrado (simulação). Ligue para um canal oficial.', tone: 'danger' });
    setSent(true);
  };

  return (
    <Modal title="Assistência de emergência" onClose={onClose}>
      {!sent ? (
        <>
          <p className="text-muted mb-4 text-sm">
            Isto registra um alerta S.O.S <strong>simulado</strong> na sua localização. Em perigo real, ligue imediatamente para um canal oficial.
          </p>
          <button type="button" onClick={confirm} className="bg-alert mb-3 w-full rounded-xl py-3 font-black tracking-wider text-white">
            CONFIRMAR S.O.S
          </button>
        </>
      ) : (
        <p className="text-safe mb-4 text-sm font-semibold">Alerta registrado no feed de ocorrências.</p>
      )}
      <div className="grid grid-cols-3 gap-2">
        {CHANNELS.map((c) => (
          <a key={c.number} href={`tel:${c.number}`} className="border-line bg-ink rounded-xl border p-3 text-center">
            <div className="text-xl font-black">{c.number}</div>
            <div className="text-muted text-[11px]">{c.label}</div>
          </a>
        ))}
      </div>
    </Modal>
  );
}
