import { describe, expect, it } from 'vitest';
import { CITY_CONFIG, buildSeedIncidents } from '../../src/data/seed';
import {
  addLogEntry,
  canTransition,
  confirmIncident,
  countByStatus,
  createIncident,
  elapsedLabel,
  filterIncidents,
  isValid,
  relativeLabel,
  shareText,
  transitionStatus,
  validateIncidentInput,
} from '../../src/services/incidentService';
import { FIXED_NOW, incident, validInput } from '../helpers';

describe('validateIncidentInput', () => {
  it('aceita uma entrada válida', () => {
    expect(isValid(validateIncidentInput(validInput(), CITY_CONFIG.bounds))).toBe(true);
  });

  it.each([
    ['title', { title: 'abc' }],
    ['title', { title: 'x'.repeat(81) }],
    ['description', { description: 'curta' }],
    ['description', { description: 'x'.repeat(501) }],
    ['locationLabel', { locationLabel: '  ' }],
    ['location', { location: { lat: Number.NaN, lng: 0 } }],
    ['category', { category: 'xyz' as never }],
    ['severity', { severity: undefined as never }],
    ['crowdEstimate', { crowdEstimate: 'huge' as never }],
    ['trafficEstimate', { trafficEstimate: undefined as never }],
  ])('rejeita %s inválido', (field, patch) => {
    const errors = validateIncidentInput(validInput(patch));
    expect(errors).toHaveProperty(field);
  });

  it('rejeita localização fora da área atendida', () => {
    const errors = validateIncidentInput(validInput({ location: { lat: 10, lng: 10 } }), CITY_CONFIG.bounds);
    expect(errors.location).toMatch(/fora da área/);
  });

  it('ignora espaços nas bordas ao validar o título', () => {
    expect(validateIncidentInput(validInput({ title: '   ab   ' })).title).toBeDefined();
  });
});

describe('createIncident', () => {
  it('cria ocorrência ativa com log inicial, raio por severidade e campos normalizados', () => {
    const inc = createIncident(validInput({ title: '  Disparos  ', severity: 'critical' }), FIXED_NOW);
    expect(inc.status).toBe('active');
    expect(inc.title).toBe('Disparos');
    expect(inc.radiusM).toBe(600);
    expect(inc.reportedAt).toBe(FIXED_NOW.toISOString());
    expect(inc.log).toHaveLength(2);
    expect(inc.log[0]!.kind).toBe('report');
    expect(inc.code).toMatch(/^OC-\d{3}-\d$/);
  });

  it('gera IDs únicos', () => {
    const a = createIncident(validInput(), FIXED_NOW);
    const b = createIncident(validInput(), FIXED_NOW);
    expect(a.id).not.toBe(b.id);
  });

  it('lança erro para entrada inválida', () => {
    expect(() => createIncident(validInput({ title: '' }))).toThrow(/inválida/);
  });

  it('origem sensor registra detecção automática', () => {
    expect(createIncident(validInput(), FIXED_NOW, 'sensor').log[0]!.detail).toMatch(/automática/);
  });
});

describe('máquina de estados', () => {
  it('permite ativo → em andamento → encerrado e registra no log', () => {
    const later = new Date(FIXED_NOW.getTime() + 60_000);
    const a = transitionStatus(incident(), 'in_progress', later);
    expect(a.status).toBe('in_progress');
    expect(a.updatedAt).toBe(later.toISOString());
    const b = transitionStatus(a, 'resolved', later, 'Via liberada');
    expect(b.status).toBe('resolved');
    expect(b.log.at(-1)!.detail).toBe('Via liberada');
  });

  it('permite voltar de em andamento para ativo (reagravamento)', () => {
    expect(canTransition('in_progress', 'active')).toBe(true);
  });

  it('não permite reabrir ocorrência encerrada nem transição para o mesmo estado', () => {
    expect(canTransition('resolved', 'active')).toBe(false);
    expect(canTransition('active', 'active')).toBe(false);
    expect(() => transitionStatus(incident({ status: 'resolved' }), 'active')).toThrow(/Transição inválida/);
  });

  it('não muta o objeto original (imutabilidade)', () => {
    const original = incident();
    transitionStatus(original, 'resolved');
    expect(original.status).toBe('active');
    expect(original.log).toHaveLength(0);
  });
});

describe('log e confirmações', () => {
  it('addLogEntry adiciona entrada e exige título', () => {
    const i = addLogEntry(incident(), 'Equipe no local', 'Unidade 302', FIXED_NOW);
    expect(i.log).toHaveLength(1);
    expect(i.log[0]!.kind).toBe('update');
    expect(() => addLogEntry(incident(), ' ', 'x')).toThrow();
  });

  it('confirmIncident incrementa confirmações, exceto se encerrada', () => {
    expect(confirmIncident(incident({ verifiedUnits: 2 })).verifiedUnits).toBe(3);
    const closed = incident({ status: 'resolved', verifiedUnits: 2 });
    expect(confirmIncident(closed)).toBe(closed);
  });
});

describe('filterIncidents', () => {
  const list = buildSeedIncidents(FIXED_NOW);

  it('filtra por status', () => {
    const resolved = filterIncidents(list, { status: 'resolved' });
    expect(resolved.length).toBeGreaterThan(0);
    expect(resolved.every((i) => i.status === 'resolved')).toBe(true);
    expect(filterIncidents(list, { status: 'all' })).toHaveLength(list.length);
  });

  it('ordena por prioridade: ativos primeiro, depois severidade', () => {
    const sorted = filterIncidents(list);
    expect(sorted[0]!.status).toBe('active');
    expect(sorted[0]!.severity).toBe('critical');
    expect(sorted.at(-1)!.status).toBe('resolved');
  });

  it('filtra por categoria, severidade mínima e texto (sem diferenciar maiúsculas)', () => {
    expect(filterIncidents(list, { category: 'traffic_hazard' }).every((i) => i.category === 'traffic_hazard')).toBe(true);
    expect(filterIncidents(list, { minSeverity: 'high' }).every((i) => ['high', 'critical'].includes(i.severity))).toBe(true);
    expect(filterIncidents(list, { query: 'INCÊNDIO' }).map((i) => i.id)).toEqual(['inc-003']);
    expect(filterIncidents(list, { query: 'OC-420' })).toHaveLength(1);
  });

  it('countByStatus soma todos os itens', () => {
    const c = countByStatus(list);
    expect(c.active + c.in_progress + c.resolved).toBe(list.length);
  });
});

describe('formatação', () => {
  it('elapsedLabel formata minutos, horas e dias', () => {
    const at = (s: number) => new Date(FIXED_NOW.getTime() - s * 1000).toISOString();
    expect(elapsedLabel(at(14 * 60 + 25), FIXED_NOW)).toBe('14m 25s');
    expect(elapsedLabel(at(2 * 3600 + 5 * 60), FIXED_NOW)).toBe('2h 05m');
    expect(elapsedLabel(at(3 * 86400 + 4 * 3600), FIXED_NOW)).toBe('3d 4h');
    expect(elapsedLabel(new Date(FIXED_NOW.getTime() + 5000).toISOString(), FIXED_NOW)).toBe('0m 00s');
  });

  it('relativeLabel', () => {
    const at = (m: number) => new Date(FIXED_NOW.getTime() - m * 60000).toISOString();
    expect(relativeLabel(at(0), FIXED_NOW)).toBe('agora');
    expect(relativeLabel(at(5), FIXED_NOW)).toBe('5min atrás');
    expect(relativeLabel(at(120), FIXED_NOW)).toBe('2h atrás');
    expect(relativeLabel(at(3000), FIXED_NOW)).toBe('2d atrás');
  });

  it('shareText inclui aviso de simulação', () => {
    expect(shareText(incident())).toMatch(/simulação acadêmica/);
  });
});
