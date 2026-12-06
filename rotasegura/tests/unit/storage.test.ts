import { describe, expect, it } from 'vitest';
import { SEED_RISK_ZONES } from '../../src/data/seed';
import { STORAGE_KEY, createSeedState, loadState, resetToSeed, saveState, type KeyValueStorage } from '../../src/services/storage';
import { FIXED_NOW, incident } from '../helpers';

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => {
      data[k] = v;
    },
    removeItem: (k) => {
      delete data[k];
    },
  };
}

describe('storage (repositório localStorage)', () => {
  it('seed inicial é rico: zonas, ocorrências ativas e encerradas', () => {
    const s = createSeedState(FIXED_NOW);
    expect(s.riskZones.length).toBeGreaterThanOrEqual(5);
    expect(s.incidents.some((i) => i.status === 'active')).toBe(true);
    expect(s.incidents.some((i) => i.status === 'resolved')).toBe(true);
    expect(s.incidents.some((i) => i.category === 'traffic_hazard')).toBe(true);
    expect(s.incidents.some((i) => i.category === 'crowd')).toBe(true);
    expect(s.session).toBeNull();
  });

  it('seed não compartilha referência com a constante (clone)', () => {
    const s = createSeedState(FIXED_NOW);
    s.riskZones[0]!.name = 'alterado';
    expect(SEED_RISK_ZONES[0]!.name).not.toBe('alterado');
  });

  it('carrega o seed e persiste quando o storage está vazio', () => {
    const st = memoryStorage();
    const s = loadState(st, FIXED_NOW);
    expect(s.incidents.length).toBeGreaterThan(0);
    expect(st.data[STORAGE_KEY]).toBeDefined();
  });

  it('faz round-trip de salvar e carregar', () => {
    const st = memoryStorage();
    const s = createSeedState(FIXED_NOW);
    s.incidents = [incident({ id: 'persistida' })];
    saveState(s, st);
    expect(loadState(st).incidents.map((i) => i.id)).toEqual(['persistida']);
  });

  it('dados corrompidos ou de outra versão caem para o seed (falha segura)', () => {
    expect(loadState(memoryStorage({ [STORAGE_KEY]: '{json quebrado' }), FIXED_NOW).incidents.length).toBeGreaterThan(1);
    expect(loadState(memoryStorage({ [STORAGE_KEY]: JSON.stringify({ version: 99 }) }), FIXED_NOW).version).toBe(1);
  });

  it('storage indisponível não derruba o app', () => {
    const broken: KeyValueStorage = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceeded');
      },
      removeItem: () => undefined,
    };
    expect(() => loadState(broken, FIXED_NOW)).not.toThrow();
  });

  it('resetToSeed restaura dados mas preserva contas e sessão', () => {
    const st = memoryStorage();
    const s = createSeedState(FIXED_NOW);
    s.incidents = [];
    s.users = [{ id: 'u1', name: 'Ana', email: 'a@b.com', passwordHash: 'h', salt: 's', createdAt: '' }];
    s.session = { userId: 'u1', name: 'Ana', email: 'a@b.com', isDemo: false, startedAt: '' };
    const r = resetToSeed(s, st, FIXED_NOW);
    expect(r.incidents.length).toBeGreaterThan(0);
    expect(r.users).toHaveLength(1);
    expect(r.session?.userId).toBe('u1');
  });
});
