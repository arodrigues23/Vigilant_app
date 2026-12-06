import { describe, expect, it } from 'vitest';
import { CITY_CONFIG } from '../../src/data/seed';
import { buildCityGraph, edgeBetween, nearestNode, nodeId } from '../../src/services/cityGraph';
import { SMALL_CONFIG, seedGraph, smallGraph } from '../helpers';

describe('cityGraph', () => {
  it('gera rows×cols nós e arestas ortogonais na malha sem diagonais', () => {
    expect(smallGraph.nodes.size).toBe(25);
    // 5 linhas × 4 horizontais + 5 colunas × 4 verticais = 40
    expect(smallGraph.edges).toHaveLength(40);
  });

  it('é determinístico para a mesma seed', () => {
    const again = buildCityGraph(CITY_CONFIG);
    expect(again.edges.map((e) => e.baseTraffic)).toEqual(seedGraph.edges.map((e) => e.baseTraffic));
    expect(again.edges.length).toBe(seedGraph.edges.length);
  });

  it('mantém condições normalizadas entre 0 e 1 e comprimentos positivos', () => {
    for (const e of seedGraph.edges) {
      expect(e.baseCrowd).toBeGreaterThanOrEqual(0);
      expect(e.baseCrowd).toBeLessThanOrEqual(1);
      expect(e.baseTraffic).toBeGreaterThanOrEqual(0);
      expect(e.baseTraffic).toBeLessThanOrEqual(1);
      expect(e.lengthM).toBeGreaterThan(0);
    }
  });

  it('vias arteriais têm mais trânsito médio que vias locais', () => {
    const avg = (cls: string) => {
      const list = seedGraph.edges.filter((e) => e.roadClass === cls);
      return list.reduce((s, e) => s + e.baseTraffic, 0) / list.length;
    };
    expect(avg('arterial')).toBeGreaterThan(avg('local') + 0.3);
  });

  it('polos de concentração aumentam o fluxo de pessoas', () => {
    const withHub = buildCityGraph({
      ...SMALL_CONFIG,
      hubs: [{ label: 'hub', center: { lat: -15.8, lng: -47.89 }, radiusM: 1500, intensity: 0.8 }],
    });
    const sum = (g: typeof smallGraph) => g.edges.reduce((s, e) => s + e.baseCrowd, 0);
    expect(sum(withHub)).toBeGreaterThan(sum(smallGraph));
  });

  it('adjacência é bidirecional e edgeBetween encontra trechos em ambos os sentidos', () => {
    const a = nodeId(0, 0);
    const b = nodeId(0, 1);
    expect(edgeBetween(smallGraph, a, b)).toBeDefined();
    expect(edgeBetween(smallGraph, b, a)).toBe(edgeBetween(smallGraph, a, b));
    expect(edgeBetween(smallGraph, a, nodeId(2, 2))).toBeUndefined();
  });

  it('nearestNode retorna o nó mais próximo', () => {
    const n = nearestNode(smallGraph, { lat: -15.81, lng: -47.9 });
    expect(n.id).toBe(nodeId(0, 0));
  });

  it('rejeita malhas menores que 2×2', () => {
    expect(() => buildCityGraph({ ...SMALL_CONFIG, rows: 1 })).toThrow();
  });
});
