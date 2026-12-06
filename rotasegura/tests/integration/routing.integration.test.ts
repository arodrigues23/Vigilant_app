import { describe, expect, it } from 'vitest';
import { CITY_CONFIG, DEFAULT_ORIGIN, DEFAULT_PREFERENCES, PLACES, SEED_RISK_ZONES, buildSeedIncidents } from '../../src/data/seed';
import { createIncident, transitionStatus } from '../../src/services/incidentService';
import { computeRoutes, type RoutingContext } from '../../src/services/routeEngine';
import { FIXED_NOW, seedGraph } from '../helpers';

/**
 * Integração serviço-a-serviço com o cenário real de demonstração:
 * seed → registro de ocorrência → recálculo de rota → encerramento.
 * Rastreia: BPMN (Registrar → Classificar → Atualizar mapa → Calcular rotas), RF-04, RF-05, RF-08, RNF-02.
 */
const baseCtx = (): RoutingContext => ({
  graph: seedGraph,
  zones: SEED_RISK_ZONES,
  incidents: buildSeedIncidents(FIXED_NOW),
  preferences: { ...DEFAULT_PREFERENCES },
});

describe('Integração: ocorrência → recálculo de rota segura', () => {
  it('para todos os destinos do seed, a rota recomendada é ao menos tão segura quanto a referência', () => {
    for (const place of PLACES) {
      const routes = computeRoutes(DEFAULT_ORIGIN, place.point, baseCtx());
      const rec = routes.find((r) => r.recommended)!;
      const fastest = routes.find((r) => r.profiles.includes('fastest'))!;
      expect(rec.evaluation.safetyScore).toBeGreaterThanOrEqual(fastest.evaluation.safetyScore);
    }
  });

  it('nova ocorrência crítica no trajeto recomendado faz a rota ser recalculada e desviar', () => {
    const ctx = baseCtx();
    const dest = PLACES.find((p) => p.id === 'poi-campus')!.point;
    const before = computeRoutes(DEFAULT_ORIGIN, dest, ctx, ['safest'])[0]!;
    // Coloca a ocorrência sobre um nó intermediário da rota atual.
    const midNode = seedGraph.nodes.get(before.nodeIds[Math.floor(before.nodeIds.length / 2)]!)!;
    const inc = createIncident(
      {
        title: 'Confronto armado relatado',
        category: 'live_alert',
        severity: 'critical',
        location: midNode.point,
        locationLabel: 'Trecho da rota',
        description: 'Relato colaborativo para teste de integração.',
        crowdEstimate: 'medium',
        trafficEstimate: 'medium',
      },
      FIXED_NOW,
    );
    const after = computeRoutes(DEFAULT_ORIGIN, dest, { ...ctx, incidents: [...ctx.incidents, inc] }, ['safest'])[0]!;
    expect(after.nodeIds).not.toContain(midNode.id);
    expect(after.evaluation.zonesCrossed).not.toContain(`zone-inc-${inc.id}`);

    // Encerrada a ocorrência, a rota original volta a ser a escolhida.
    const closed = transitionStatus(inc, 'resolved', FIXED_NOW);
    const restored = computeRoutes(DEFAULT_ORIGIN, dest, { ...ctx, incidents: [...ctx.incidents, closed] }, ['safest'])[0]!;
    expect(restored.nodeIds).toEqual(before.nodeIds);
  });

  it('desempenho (RNF-02): 4 perfis para 8 destinos em menos de 1,5 s no total', () => {
    const t0 = performance.now();
    for (const place of PLACES) computeRoutes(DEFAULT_ORIGIN, place.point, baseCtx());
    expect(performance.now() - t0).toBeLessThan(1500);
  });

  it('o grafo de demonstração cobre a área configurada', () => {
    expect(seedGraph.nodes.size).toBe(CITY_CONFIG.rows * CITY_CONFIG.cols);
  });
});
