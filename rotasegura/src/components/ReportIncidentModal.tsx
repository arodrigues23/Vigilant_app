import { useState, type FormEvent } from 'react';
import { CITY_CONFIG, DEFAULT_ORIGIN, PLACES } from '../data/seed';
import {
  CATEGORY_LABEL,
  FLOW_LABEL,
  SEVERITY_LABEL,
  createIncident,
  isValid,
  validateIncidentInput,
  type ValidationErrors,
} from '../services/incidentService';
import { useApp } from '../state/AppContext';
import type { FlowEstimate, GeoPoint, IncidentCategory, IncidentInput, Severity } from '../types';
import { Modal } from './ui';

const LOCATIONS: { id: string; label: string; point: GeoPoint }[] = [
  { id: 'me', label: 'Minha localização (simulada)', point: DEFAULT_ORIGIN },
  ...PLACES.map((p) => ({ id: p.id, label: `${p.name} • ${p.hint}`, point: p.point })),
];

const fieldCls = 'bg-ink border-line w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-brand';

export function ReportIncidentModal({ onClose, initialPoint }: { onClose: () => void; initialPoint?: GeoPoint }) {
  const { dispatch } = useApp();
  const [form, setForm] = useState<IncidentInput>({
    title: '',
    category: 'live_alert',
    severity: 'high',
    location: initialPoint ?? DEFAULT_ORIGIN,
    locationLabel: initialPoint ? 'Ponto marcado no mapa' : LOCATIONS[0]!.label,
    description: '',
    crowdEstimate: 'medium',
    trafficEstimate: 'medium',
  });
  const [errors, setErrors] = useState<ValidationErrors>({});

  const set = <K extends keyof IncidentInput>(k: K, v: IncidentInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateIncidentInput(form, CITY_CONFIG.bounds);
    setErrors(errs);
    if (!isValid(errs)) return;
    const incident = createIncident(form);
    dispatch({ type: 'ADD_INCIDENT', incident });
    dispatch({ type: 'SHOW_TOAST', message: 'Ocorrência registrada. Mapa e rotas atualizados.', tone: 'success' });
    onClose();
  };

  const err = (k: keyof IncidentInput) =>
    errors[k] ? (
      <p className="text-alert mt-1 text-xs" role="alert">
        {errors[k]}
      </p>
    ) : null;

  return (
    <Modal title="Registrar ocorrência" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-3">
        <label className="block text-xs">
          <span className="text-muted mb-1 block">Título</span>
          <input className={fieldCls} value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Ex.: Disparos relatados" />
          {err('title')}
        </label>
        <label className="block text-xs">
          <span className="text-muted mb-1 block">Categoria</span>
          <select className={fieldCls} value={form.category} onChange={(e) => set('category', e.target.value as IncidentCategory)}>
            {Object.entries(CATEGORY_LABEL)
              .filter(([k]) => k !== 'sos')
              .map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
          </select>
        </label>
        <fieldset>
          <legend className="text-muted mb-1 text-xs">Severidade</legend>
          <div className="grid grid-cols-4 gap-2">
            {(Object.keys(SEVERITY_LABEL) as Severity[]).map((s) => (
              <button
                type="button"
                key={s}
                aria-pressed={form.severity === s}
                onClick={() => set('severity', s)}
                className={`rounded-lg border py-2 text-xs ${form.severity === s ? 'border-brand bg-brand/20 text-white' : 'border-line text-muted'}`}
              >
                {SEVERITY_LABEL[s]}
              </button>
            ))}
          </div>
        </fieldset>
        {!initialPoint && (
          <label className="block text-xs">
            <span className="text-muted mb-1 block">Local</span>
            <select
              className={fieldCls}
              value={LOCATIONS.find((l) => l.label === form.locationLabel)?.id ?? 'me'}
              onChange={(e) => {
                const l = LOCATIONS.find((x) => x.id === e.target.value)!;
                setForm((f) => ({ ...f, location: l.point, locationLabel: l.label }));
              }}
            >
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
            {err('location')}
          </label>
        )}
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs">
            <span className="text-muted mb-1 block">Fluxo de pessoas</span>
            <select className={fieldCls} value={form.crowdEstimate} onChange={(e) => set('crowdEstimate', e.target.value as FlowEstimate)}>
              {Object.entries(FLOW_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs">
            <span className="text-muted mb-1 block">Trânsito</span>
            <select className={fieldCls} value={form.trafficEstimate} onChange={(e) => set('trafficEstimate', e.target.value as FlowEstimate)}>
              {Object.entries(FLOW_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-xs">
          <span className="text-muted mb-1 block">Descrição</span>
          <textarea
            className={`${fieldCls} min-h-20`}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="O que está acontecendo? Não inclua nomes ou fotos de pessoas."
          />
          {err('description')}
        </label>
        <button type="submit" className="bg-brand w-full rounded-xl py-3 font-bold text-white">
          Enviar ocorrência
        </button>
        <p className="text-muted text-[11px]">Relatos são anônimos. Não exponha pessoas. Em perigo, ligue 190.</p>
      </form>
    </Modal>
  );
}
