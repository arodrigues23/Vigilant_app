import { CITY_CONFIG, DEFAULT_PREFERENCES } from '../src/data/seed';
import { buildCityGraph, type CityGraphConfig } from '../src/services/cityGraph';
import type { RoutingContext } from '../src/services/routeEngine';
import type { Incident, IncidentInput, RiskZone } from '../src/types';

export const FIXED_NOW = new Date('2026-11-20T15:00:00.000Z');

export const seedGraph = buildCityGraph(CITY_CONFIG);

/** Malha pequena e uniforme (sem diagonais nem polos) para testes determinísticos do algoritmo. */
export const SMALL_CONFIG: CityGraphConfig = {
  bounds: { south: -15.81, west: -47.9, north: -15.79, east: -47.88 },
  rows: 5,
  cols: 5,
  arterialRows: [],
  arterialCols: [],
  hubs: [],
  seed: 1,
  diagonalChance: 0,
};

export const smallGraph = buildCityGraph(SMALL_CONFIG);

export function ctx(overrides: Partial<RoutingContext> = {}): RoutingContext {
  return { graph: smallGraph, zones: [], incidents: [], preferences: { ...DEFAULT_PREFERENCES }, ...overrides };
}

export function zone(partial: Partial<RiskZone> = {}): RiskZone {
  return {
    id: 'z-test',
    name: 'Zona teste',
    level: 'critical',
    center: { lat: -15.8, lng: -47.89 },
    radiusM: 300,
    attentionRadiusM: 500,
    description: 'teste',
    source: 'historic',
    recentIncidents: 1,
    ...partial,
  };
}

export function validInput(partial: Partial<IncidentInput> = {}): IncidentInput {
  return {
    title: 'Disparos relatados',
    category: 'live_alert',
    severity: 'high',
    location: { lat: -15.8, lng: -47.89 },
    locationLabel: 'Setor teste',
    description: 'Vários relatos de disparos na região.',
    crowdEstimate: 'medium',
    trafficEstimate: 'medium',
    ...partial,
  };
}

export function incident(partial: Partial<Incident> = {}): Incident {
  return {
    id: 'inc-test',
    code: 'OC-000-0',
    title: 'Ocorrência teste',
    category: 'live_alert',
    severity: 'critical',
    status: 'active',
    location: { lat: -15.8, lng: -47.89 },
    locationLabel: 'Centro',
    description: 'Ocorrência para testes',
    crowdEstimate: 'low',
    trafficEstimate: 'low',
    radiusM: 300,
    reportedAt: FIXED_NOW.toISOString(),
    updatedAt: FIXED_NOW.toISOString(),
    verifiedUnits: 0,
    source: 'user',
    log: [],
    ...partial,
  };
}
