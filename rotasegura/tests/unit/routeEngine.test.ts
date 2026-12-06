import { describe, expect, it } from 'vitest';
import { nodeId } from '../../src/services/cityGraph';
import {
  ALL_PROFILES,
  LEVEL_WEIGHT,
  PROFILE_WEIGHTS,
  avoidZoneFromIncident,
  computeConditionMap,
  computeRoutes,
  computeSafetyScore,
  edgeCost,
  evaluateRoute,
  findPath,
  incidentsToZones,
  scoreBand,
  zoneExposure,
} from '../../src/services/routeEngine';
import { ctx, incident, smallGraph, zone } from '../helpers';

const ORIGIN = smallGraph.nodes.get(nodeId(2, 0))!.point;
const DEST = smallGraph.nodes.get(nodeId(2, 4))!.point;
const CENTER = nodeId(2, 2);

describe('computeSafetyScore (fórmula explicável)', () => {
  it('rota sem risco, sem pessoas e sem trânsito vale 100', () => {
    const r = computeSafetyScore({ avgRisk: 0, maxRisk: 0, avgCrowd: 0, avgTraffic: 0 }, { crowdSensitivity: 1, trafficSensitivity: 1 });
    expect(r.score).toBe(100);
    expect(r.penalties).toEqual({ risk: 0, crowd: 0, traffic: 0 });
  });

  it('pior caso possível vale 0 e as penalidades somam 100', () => {
    const r = computeSafetyScore({ avgRisk: 1, maxRisk: 1, avgCrowd: 1, avgTraffic: 1 }, { crowdSensitivity: 1, trafficSensitivity: 1 });
    expect(r.score).toBe(0);
    expect(r.penalties.risk + r.penalties.crowd + r.penalties.traffic).toBe(100);
  });

  it('risco pesa mais que pessoas e trânsito (prioridade de segurança)', () => {
    const risky = computeSafetyScore({ avgRisk: 0.5, maxRisk: 0.5, avgCrowd: 0, avgTraffic: 0 }, { crowdSensitivity: 1, trafficSensitivity: 1 });
    const crowded = computeSafetyScore({ avgRisk: 0, maxRisk: 0, avgCrowd: 0.5, avgTraffic: 0 }, { crowdSensitivity: 1, trafficSensitivity: 1 });
    expect(risky.score).toBeLessThan(crowded.score);
  });

  it('preferência do usuário controla a penalidade de pessoas e trânsito', () => {
    const m = { avgRisk: 0, maxRisk: 0, avgCrowd: 0.8, avgTraffic: 0.8 };
    const indifferent = computeSafetyScore(m, { crowdSensitivity: 0, trafficSensitivity: 0 });
    const sensitive = computeSafetyScore(m, { crowdSensitivity: 1, trafficSensitivity: 1 });
    expect(indifferent.score).toBe(100);
    expect(sensitive.score).toBeLessThan(70);
  });

  it('limita valores fora da faixa (entrada defensiva)', () => {
    const r = computeSafetyScore({ avgRisk: 5, maxRisk: 5, avgCrowd: -1, avgTraffic: 2 }, { crowdSensitivity: 3, trafficSensitivity: 1 });
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });

  it('scoreBand classifica faixas', () => {
    expect(scoreBand(90).tone).toBe('safe');
    expect(scoreBand(60).tone).toBe('warn');
    expect(scoreBand(20).tone).toBe('danger');
  });
});

describe('zoneExposure', () => {
  const z = zone({ center: { lat: 0, lng: 0 }, radiusM: 100, attentionRadiusM: 300, level: 'high' });
  it('dentro do raio = peso do nível', () => {
    expect(zoneExposure({ lat: 0, lng: -0.001 }, { lat: 0, lng: 0.001 }, z)).toBe(LEVEL_WEIGHT.high);
  });
  it('no anel de atenção decai e fora dele é zero', () => {
    const mid = zoneExposure({ lat: 0.0018, lng: -0.001 }, { lat: 0.0018, lng: 0.001 }, z); // ~200 m
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(LEVEL_WEIGHT.high * 0.6);
    expect(zoneExposure({ lat: 0.01, lng: -0.001 }, { lat: 0.01, lng: 0.001 }, z)).toBe(0);
  });
  it('zona sem anel de atenção válido não gera exposição fora do raio', () => {
    const flat = zone({ center: { lat: 0, lng: 0 }, radiusM: 100, attentionRadiusM: 100 });
    expect(zoneExposure({ lat: 0.0015, lng: -0.001 }, { lat: 0.0015, lng: 0.001 }, flat)).toBe(0);
  });
});

describe('findPath (Dijkstra)', () => {
  it('encontra o caminho mínimo por comprimento', () => {
    const path = findPath(smallGraph, nodeId(0, 0), nodeId(0, 4), (e) => e.lengthM);
    expect(path).toEqual([nodeId(0, 0), nodeId(0, 1), nodeId(0, 2), nodeId(0, 3), nodeId(0, 4)]);
  });
  it('origem = destino retorna caminho unitário', () => {
    expect(findPath(smallGraph, CENTER, CENTER, () => 1)).toEqual([CENTER]);
  });
  it('retorna null para nós inexistentes', () => {
    expect(findPath(smallGraph, 'x', CENTER, () => 1)).toBeNull();
  });
  it('retorna null quando o destino é inalcançável', () => {
    const path = findPath(smallGraph, nodeId(0, 0), nodeId(4, 4), (e) => (e.to === nodeId(4, 4) || e.from === nodeId(4, 4) ? Infinity : 1));
    // Custo infinito não relaxa a distância → nó nunca é visitado.
    expect(path).toBeNull();
  });
});

describe('computeRoutes — evitar zonas de risco', () => {
  const dangerous = ctx({ zones: [zone({ center: smallGraph.nodes.get(CENTER)!.point, radiusM: 350, attentionRadiusM: 600 })] });

  it('a rota mais segura desvia da zona crítica no caminho direto', () => {
    const routes = computeRoutes(ORIGIN, DEST, dangerous);
    const safest = routes.find((r) => r.profiles.includes('safest'))!;
    expect(safest.nodeIds).not.toContain(CENTER);
    expect(safest.evaluation.zonesCrossed).toHaveLength(0);
  });

  it('a rota de referência (mais rápida) atravessa a zona e tem pontuação menor', () => {
    const routes = computeRoutes(ORIGIN, DEST, dangerous);
    const fastest = routes.find((r) => r.profiles.includes('fastest'))!;
    const safest = routes.find((r) => r.profiles.includes('safest'))!;
    expect(fastest.nodeIds).toContain(CENTER);
    expect(fastest.evaluation.zonesCrossed).toContain('z-test');
    expect(fastest.evaluation.warnings).toContain('Atravessa zona de risco alto ou crítico');
    expect(safest.evaluation.safetyScore).toBeGreaterThan(fastest.evaluation.safetyScore);
    expect(safest.evaluation.distanceM).toBeGreaterThan(fastest.evaluation.distanceM);
  });

  it('marca exatamente uma rota recomendada, a de maior safetyScore', () => {
    const routes = computeRoutes(ORIGIN, DEST, dangerous);
    const rec = routes.filter((r) => r.recommended);
    expect(rec).toHaveLength(1);
    expect(rec[0]!.evaluation.safetyScore).toBe(Math.max(...routes.map((r) => r.evaluation.safetyScore)));
  });

  it('sem zonas, rotas idênticas são deduplicadas acumulando perfis', () => {
    const routes = computeRoutes(ORIGIN, DEST, ctx());
    const totalProfiles = routes.reduce((s, r) => s + r.profiles.length, 0);
    expect(totalProfiles).toBe(ALL_PROFILES.length);
    expect(routes.length).toBeLessThanOrEqual(ALL_PROFILES.length);
    const merged = routes.find((r) => r.profiles.length > 1);
    if (merged) expect(merged.label).toContain('·');
  });

  it('pontos da rota começam na origem e terminam no destino', () => {
    const [r] = computeRoutes(ORIGIN, DEST, ctx());
    expect(r!.points[0]).toEqual(ORIGIN);
    expect(r!.points.at(-1)).toEqual(DEST);
  });

  it('permite calcular apenas um subconjunto de perfis', () => {
    const routes = computeRoutes(ORIGIN, DEST, ctx(), ['safest']);
    expect(routes).toHaveLength(1);
    expect(routes[0]!.profiles).toEqual(['safest']);
  });
});

describe('computeRoutes — fluxo de pessoas e trânsito', () => {
  it('perfil "menor fluxo de pessoas" evita aglomeração relatada', () => {
    const crowdInc = incident({
      category: 'crowd',
      severity: 'medium',
      crowdEstimate: 'high',
      location: smallGraph.nodes.get(CENTER)!.point,
      radiusM: 300,
    });
    const c = ctx({ incidents: [crowdInc] });
    const routes = computeRoutes(ORIGIN, DEST, c);
    const low = routes.find((r) => r.profiles.includes('lowCrowd'))!;
    const fast = routes.find((r) => r.profiles.includes('fastest'))!;
    expect(low.evaluation.avgCrowd).toBeLessThan(fast.evaluation.avgCrowd);
    expect(low.nodeIds).not.toContain(CENTER);
  });

  it('perfil "evitar trânsito" evita congestionamento relatado', () => {
    const jam = incident({
      category: 'traffic_hazard',
      severity: 'medium',
      trafficEstimate: 'high',
      location: smallGraph.nodes.get(CENTER)!.point,
      radiusM: 400,
    });
    const routes = computeRoutes(ORIGIN, DEST, ctx({ incidents: [jam] }));
    const avoid = routes.find((r) => r.profiles.includes('avoidTraffic'))!;
    expect(avoid.nodeIds).not.toContain(CENTER);
  });

  it('ocorrência encerrada deixa de influenciar as rotas', () => {
    const closed = incident({ status: 'resolved', location: smallGraph.nodes.get(CENTER)!.point });
    const routes = computeRoutes(ORIGIN, DEST, ctx({ incidents: [closed] }));
    expect(routes.every((r) => r.evaluation.zonesCrossed.length === 0)).toBe(true);
    expect(incidentsToZones([closed])).toHaveLength(0);
  });

  it('ETA de carro aumenta com trânsito e a pé com fluxo de pessoas', () => {
    const path = [nodeId(0, 0), nodeId(0, 1)];
    const calm = evaluateRoute(path, ctx());
    const jam = incident({ category: 'traffic_hazard', trafficEstimate: 'high', crowdEstimate: 'high', location: smallGraph.nodes.get(nodeId(0, 0))!.point, radiusM: 800 });
    const busy = evaluateRoute(path, ctx({ incidents: [jam] }));
    expect(busy.etaMin).toBeGreaterThanOrEqual(calm.etaMin);
    const walk = evaluateRoute(path, ctx({ preferences: { crowdSensitivity: 0.5, trafficSensitivity: 0.5, mode: 'walk' } }));
    expect(walk.etaMin).toBeGreaterThan(calm.etaMin);
  });

  it('evaluateRoute rejeita caminhos com trechos inexistentes', () => {
    expect(() => evaluateRoute([nodeId(0, 0), nodeId(3, 3)], ctx())).toThrow(/Trecho inexistente/);
  });
});

describe('zonas derivadas de ocorrências e "evitar área"', () => {
  it('ocorrências abertas de perigo físico viram zonas temporárias', () => {
    const zones = incidentsToZones([
      incident({ id: 'a', category: 'live_alert', severity: 'critical' }),
      incident({ id: 'b', category: 'medical' }),
      incident({ id: 'c', category: 'fire', status: 'in_progress', severity: 'high' }),
    ]);
    expect(zones.map((z) => z.incidentId)).toEqual(['a', 'c']);
    expect(zones[0]!.level).toBe('critical');
    expect(zones[0]!.attentionRadiusM).toBeGreaterThan(zones[0]!.radiusM);
  });

  it('avoidZoneFromIncident cria zona crítica com raio mínimo', () => {
    const z = avoidZoneFromIncident(incident({ category: 'medical', radiusM: 100 }));
    expect(z.level).toBe('critical');
    expect(z.radiusM).toBeGreaterThanOrEqual(400);
    expect(z.source).toBe('avoid_request');
  });

  it('pedido de evitar área faz a rota segura desviar mesmo de ocorrência médica', () => {
    const med = incident({ category: 'medical', severity: 'low', location: smallGraph.nodes.get(CENTER)!.point });
    const without = computeRoutes(ORIGIN, DEST, ctx({ incidents: [med] }), ['safest'])[0]!;
    const withAvoid = computeRoutes(ORIGIN, DEST, ctx({ incidents: [med], avoidZones: [avoidZoneFromIncident(med)] }), ['safest'])[0]!;
    expect(withAvoid.nodeIds).not.toContain(CENTER);
    expect(withAvoid.nodeIds.join()).not.toBe(without.nodeIds.join());
  });
});

describe('edgeCost / conditions', () => {
  it('custo cresce com risco ponderado pelo perfil', () => {
    const c = ctx({ zones: [zone({ center: smallGraph.nodes.get(CENTER)!.point })] });
    const conds = computeConditionMap(c);
    const risky = smallGraph.edges.find((e) => conds.get(e.id)!.risk > 0)!;
    const cond = conds.get(risky.id)!;
    expect(edgeCost(risky, cond, PROFILE_WEIGHTS.safest)).toBeGreaterThan(edgeCost(risky, cond, PROFILE_WEIGHTS.fastest));
  });

  it('todas as condições ficam normalizadas em 0..1', () => {
    const conds = computeConditionMap(ctx({ zones: [zone()], incidents: [incident({ category: 'crowd', crowdEstimate: 'high' })] }));
    for (const c of conds.values()) {
      for (const v of [c.risk, c.crowd, c.traffic]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });
});
