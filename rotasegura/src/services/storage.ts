import { DEFAULT_PREFERENCES, SEED_RISK_ZONES, buildSeedIncidents } from '../data/seed';
import type { Incident, RiskZone, RoutePreferences, Session, StoredUser } from '../types';

/**
 * Repositório de persistência local (localStorage) com versionamento de schema.
 * Dados corrompidos ou de versão antiga são substituídos pelo seed (falha segura).
 */

export const SCHEMA_VERSION = 1;

export interface PersistedState {
  version: number;
  incidents: Incident[];
  riskZones: RiskZone[];
  users: StoredUser[];
  preferences: RoutePreferences;
  followedIncidentIds: string[];
  session: Session | null;
}

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const prefix = (import.meta.env?.VITE_STORAGE_PREFIX as string | undefined) || 'rotasegura';
export const STORAGE_KEY = `${prefix}:state:v${SCHEMA_VERSION}`;

export function createSeedState(now: Date = new Date()): PersistedState {
  return {
    version: SCHEMA_VERSION,
    incidents: buildSeedIncidents(now),
    riskZones: structuredClone(SEED_RISK_ZONES),
    users: [],
    preferences: { ...DEFAULT_PREFERENCES },
    followedIncidentIds: [],
    session: null,
  };
}

function isPersistedState(v: unknown): v is PersistedState {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  return (
    s.version === SCHEMA_VERSION &&
    Array.isArray(s.incidents) &&
    Array.isArray(s.riskZones) &&
    Array.isArray(s.users) &&
    Array.isArray(s.followedIncidentIds) &&
    typeof s.preferences === 'object' &&
    s.preferences !== null
  );
}

export function loadState(storage: KeyValueStorage | undefined = globalThis.localStorage, now: Date = new Date()): PersistedState {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isPersistedState(parsed)) return parsed;
    }
  } catch {
    // JSON inválido ou storage indisponível → segue para o seed.
  }
  const seed = createSeedState(now);
  saveState(seed, storage);
  return seed;
}

export function saveState(state: PersistedState, storage: KeyValueStorage | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota excedida ou modo privado: o app continua funcionando em memória.
  }
}

/** Restaura os dados de demonstração, preservando contas e sessão atual. */
export function resetToSeed(current: PersistedState, storage?: KeyValueStorage, now: Date = new Date()): PersistedState {
  const fresh = { ...createSeedState(now), users: current.users, session: current.session };
  saveState(fresh, storage ?? globalThis.localStorage);
  return fresh;
}
