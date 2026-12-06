import type {
  Bounds,
  FlowEstimate,
  Incident,
  IncidentCategory,
  IncidentInput,
  IncidentLogEntry,
  IncidentStatus,
  Severity,
} from '../types';
import { isWithinBounds } from './geo';
import { generateId } from './random';

export const CATEGORY_LABEL: Record<IncidentCategory, string> = {
  live_alert: 'Alerta ao vivo (disparos/confronto)',
  risk_zone: 'Zona de risco / bloqueio',
  traffic_hazard: 'Perigo de trânsito',
  crowd: 'Aglomeração',
  fire: 'Incêndio',
  medical: 'Atendimento médico',
  environmental: 'Risco ambiental',
  sos: 'Pedido de S.O.S',
};

export const SEVERITY_LABEL: Record<Severity, string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
  critical: 'Crítica',
};

export const STATUS_LABEL: Record<IncidentStatus, string> = {
  active: 'Urgente',
  in_progress: 'Em andamento',
  resolved: 'Encerrado',
};

export const FLOW_LABEL: Record<FlowEstimate, string> = { low: 'Baixo', medium: 'Médio', high: 'Alto' };

const SEVERITY_RADIUS: Record<Severity, number> = { low: 200, medium: 300, high: 450, critical: 600 };
const SEVERITY_RANK: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };
const STATUS_RANK: Record<IncidentStatus, number> = { active: 0, in_progress: 1, resolved: 2 };

/** Máquina de estados da ocorrência (BPMN: gateway "Situação controlada?"). */
export const ALLOWED_TRANSITIONS: Record<IncidentStatus, IncidentStatus[]> = {
  active: ['in_progress', 'resolved'],
  in_progress: ['active', 'resolved'],
  resolved: [],
};

export type ValidationErrors = Partial<Record<keyof IncidentInput, string>>;

export function validateIncidentInput(input: Partial<IncidentInput>, bounds?: Bounds): ValidationErrors {
  const errors: ValidationErrors = {};
  const title = input.title?.trim() ?? '';
  const description = input.description?.trim() ?? '';
  if (title.length < 5) errors.title = 'Informe um título com pelo menos 5 caracteres.';
  else if (title.length > 80) errors.title = 'O título deve ter no máximo 80 caracteres.';
  if (description.length < 10) errors.description = 'Descreva a ocorrência com pelo menos 10 caracteres.';
  else if (description.length > 500) errors.description = 'A descrição deve ter no máximo 500 caracteres.';
  if (!input.category || !(input.category in CATEGORY_LABEL)) errors.category = 'Selecione uma categoria válida.';
  if (!input.severity || !(input.severity in SEVERITY_LABEL)) errors.severity = 'Selecione a severidade.';
  if (!input.crowdEstimate || !(input.crowdEstimate in FLOW_LABEL)) errors.crowdEstimate = 'Estime o fluxo de pessoas.';
  if (!input.trafficEstimate || !(input.trafficEstimate in FLOW_LABEL)) errors.trafficEstimate = 'Estime o trânsito.';
  const loc = input.location;
  if (!loc || !Number.isFinite(loc.lat) || !Number.isFinite(loc.lng)) errors.location = 'Localização inválida.';
  else if (bounds && !isWithinBounds(loc, bounds)) errors.location = 'A localização está fora da área atendida.';
  if (!input.locationLabel?.trim()) errors.locationLabel = 'Informe uma referência do local.';
  return errors;
}

export const isValid = (errors: ValidationErrors) => Object.keys(errors).length === 0;

function makeLog(now: Date, title: string, detail: string, kind: IncidentLogEntry['kind']): IncidentLogEntry {
  return { id: generateId('log', now), at: now.toISOString(), title, detail, kind };
}

export function createIncident(input: IncidentInput, now: Date = new Date(), source: Incident['source'] = 'user'): Incident {
  const errors = validateIncidentInput(input);
  if (!isValid(errors)) throw new Error(`Ocorrência inválida: ${Object.values(errors).join(' ')}`);
  const id = generateId('inc', now);
  const code = `OC-${String(now.getTime() % 1000).padStart(3, '0')}-${Math.floor(Math.random() * 10)}`;
  return {
    id,
    code,
    title: input.title.trim(),
    category: input.category,
    severity: input.severity,
    status: 'active',
    location: input.location,
    locationLabel: input.locationLabel.trim(),
    description: input.description.trim(),
    crowdEstimate: input.crowdEstimate,
    trafficEstimate: input.trafficEstimate,
    radiusM: SEVERITY_RADIUS[input.severity],
    reportedAt: now.toISOString(),
    updatedAt: now.toISOString(),
    verifiedUnits: 0,
    source,
    log: [
      makeLog(now, 'Relato inicial registrado', source === 'user' ? 'Relato colaborativo do usuário' : 'Detecção automática', 'report'),
      makeLog(now, `Classificação de risco: ${SEVERITY_LABEL[input.severity].toLowerCase()}`, 'Mapa e rotas atualizados', 'system'),
    ],
  };
}

export const canTransition = (from: IncidentStatus, to: IncidentStatus) => ALLOWED_TRANSITIONS[from].includes(to);

export function transitionStatus(incident: Incident, to: IncidentStatus, now: Date = new Date(), note?: string): Incident {
  if (!canTransition(incident.status, to)) {
    throw new Error(`Transição inválida: ${STATUS_LABEL[incident.status]} → ${STATUS_LABEL[to]}`);
  }
  return {
    ...incident,
    status: to,
    updatedAt: now.toISOString(),
    log: [...incident.log, makeLog(now, `Status: ${STATUS_LABEL[to].toLowerCase()}`, note ?? 'Atualização de status', 'status')],
  };
}

export function addLogEntry(incident: Incident, title: string, detail: string, now: Date = new Date()): Incident {
  if (!title.trim()) throw new Error('A entrada do log precisa de um título.');
  return {
    ...incident,
    updatedAt: now.toISOString(),
    log: [...incident.log, makeLog(now, title.trim(), detail.trim(), 'update')],
  };
}

/** Confirmação colaborativa ("verificar") — aumenta unidades verificadas. */
export function confirmIncident(incident: Incident, now: Date = new Date()): Incident {
  if (incident.status === 'resolved') return incident;
  return {
    ...incident,
    verifiedUnits: incident.verifiedUnits + 1,
    updatedAt: now.toISOString(),
    log: [...incident.log, makeLog(now, 'Relato confirmado', 'Outro usuário confirmou a ocorrência', 'update')],
  };
}

export interface IncidentFilter {
  status?: IncidentStatus | 'all';
  category?: IncidentCategory | 'all';
  minSeverity?: Severity;
  query?: string;
}

/** Filtra e ordena por prioridade: status → severidade → mais recente. */
export function filterIncidents(list: Incident[], filter: IncidentFilter = {}): Incident[] {
  const q = filter.query?.trim().toLowerCase();
  return list
    .filter((i) => !filter.status || filter.status === 'all' || i.status === filter.status)
    .filter((i) => !filter.category || filter.category === 'all' || i.category === filter.category)
    .filter((i) => !filter.minSeverity || SEVERITY_RANK[i.severity] <= SEVERITY_RANK[filter.minSeverity])
    .filter((i) => !q || `${i.title} ${i.locationLabel} ${i.description} ${i.code}`.toLowerCase().includes(q))
    .sort(
      (a, b) =>
        STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
        SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] ||
        b.reportedAt.localeCompare(a.reportedAt),
    );
}

export function countByStatus(list: Incident[]): Record<IncidentStatus, number> {
  return list.reduce(
    (acc, i) => ({ ...acc, [i.status]: acc[i.status] + 1 }),
    { active: 0, in_progress: 0, resolved: 0 } as Record<IncidentStatus, number>,
  );
}

/** "14m 25s", "2h 05m", "3d 4h" */
export function elapsedLabel(fromIso: string, now: Date = new Date()): string {
  const s = Math.max(0, Math.floor((now.getTime() - new Date(fromIso).getTime()) / 1000));
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}m`;
  return `${Math.floor(s / 86400)}d ${Math.floor((s % 86400) / 3600)}h`;
}

export function relativeLabel(fromIso: string, now: Date = new Date()): string {
  const m = Math.max(0, Math.floor((now.getTime() - new Date(fromIso).getTime()) / 60000));
  if (m < 1) return 'agora';
  if (m < 60) return `${m}min atrás`;
  if (m < 1440) return `${Math.floor(m / 60)}h atrás`;
  return `${Math.floor(m / 1440)}d atrás`;
}

export function shareText(incident: Incident): string {
  return `⚠️ ${incident.title} (${SEVERITY_LABEL[incident.severity]}) — ${incident.locationLabel}. Status: ${
    STATUS_LABEL[incident.status]
  }. Evite a área. [RotaSegura • simulação acadêmica]`;
}
