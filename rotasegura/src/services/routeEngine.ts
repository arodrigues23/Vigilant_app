import type { GeoPoint, Incident, RiskLevel, RiskZone, RoutePreferences } from '../types';
import { type CityGraph, type GraphEdge, nearestNode } from './cityGraph';
import { distancePointToSegmentM, haversineM, midpoint } from './geo';

/**
 * Motor de Roteamento Seguro (ADR-002).
 *
 * 1. Cada trecho (aresta) recebe três condições normalizadas 0..1:
 *    - risk: exposição a zonas de risco (históricas + derivadas de ocorrências ativas);
 *    - crowd: fluxo estimado de pessoas;
 *    - traffic: congestionamento de veículos.
 * 2. Para cada PERFIL de rota, o Dijkstra minimiza: comprimento × (1 + Σ peso·condição).
 * 3. Cada rota candidata é avaliada com a MESMA fórmula de safetyScore (0–100),
 *    usando as preferências do usuário — assim os candidatos são comparáveis.
 */

export type RouteProfile = 'safest' | 'lowCrowd' | 'avoidTraffic' | 'fastest';

export interface ProfileWeights {
  risk: number;
  crowd: number;
  traffic: number;
  label: string;
  description: string;
}

export const PROFILE_WEIGHTS: Record<RouteProfile, ProfileWeights> = {
  safest: { risk: 15, crowd: 0.5, traffic: 0.5, label: 'Mais segura', description: 'Evita zonas de risco ao máximo' },
  lowCrowd: { risk: 8, crowd: 5, traffic: 0.3, label: 'Menor fluxo de pessoas', description: 'Evita aglomerações mantendo a segurança' },
  avoidTraffic: { risk: 8, crowd: 0.3, traffic: 5, label: 'Evitar trânsito', description: 'Foge de gargalos e congestionamentos' },
  fastest: { risk: 0, crowd: 0, traffic: 0.6, label: 'Mais rápida (referência)', description: 'Ignora riscos — apenas para comparação' },
};

export const ALL_PROFILES: RouteProfile[] = ['safest', 'lowCrowd', 'avoidTraffic', 'fastest'];

export const LEVEL_WEIGHT: Record<RiskLevel, number> = { low: 0.25, medium: 0.5, high: 0.8, critical: 1 };

/** Penalidades máximas da fórmula do safetyScore (somam 100). */
export const SCORE_WEIGHTS = { risk: 60, crowd: 20, traffic: 20 } as const;

export interface EdgeConditions {
  risk: number;
  crowd: number;
  traffic: number;
  zoneIds: string[];
}

export interface RoutingContext {
  graph: CityGraph;
  zones: RiskZone[];
  incidents: Incident[];
  preferences: RoutePreferences;
  /** Zonas extras pedidas pelo usuário (ex.: "Traçar rota evitando área"). */
  avoidZones?: RiskZone[];
}

export interface RouteEvaluation {
  distanceM: number;
  etaMin: number;
  avgRisk: number;
  maxRisk: number;
  avgCrowd: number;
  avgTraffic: number;
  safetyScore: number;
  penalties: { risk: number; crowd: number; traffic: number };
  zonesCrossed: string[];
  warnings: string[];
}

export interface RouteCandidate {
  id: string;
  profiles: RouteProfile[];
  label: string;
  nodeIds: string[];
  points: GeoPoint[];
  evaluation: RouteEvaluation;
  recommended: boolean;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const round1 = (v: number) => Math.round(v * 10) / 10;

const ZONE_CATEGORIES = new Set(['live_alert', 'risk_zone', 'fire', 'environmental', 'sos']);
const isOpen = (i: Incident) => i.status !== 'resolved';

/** Converte ocorrências abertas com perigo físico em zonas de risco temporárias. */
export function incidentsToZones(incidents: Incident[]): RiskZone[] {
  return incidents
    .filter((i) => isOpen(i) && ZONE_CATEGORIES.has(i.category))
    .map((i) => ({
      id: `zone-inc-${i.id}`,
      name: i.title,
      level: i.severity,
      center: i.location,
      radiusM: i.radiusM,
      attentionRadiusM: Math.round(i.radiusM * 1.6),
      description: i.description,
      source: 'incident' as const,
      recentIncidents: 1,
      incidentId: i.id,
    }));
}

/** Cria a zona de "evitar área" a partir de uma ocorrência (ação rápida da tela de detalhes). */
export function avoidZoneFromIncident(incident: Incident): RiskZone {
  return {
    id: `avoid-${incident.id}`,
    name: `Evitar: ${incident.title}`,
    level: 'critical',
    center: incident.location,
    radiusM: Math.max(400, incident.radiusM),
    attentionRadiusM: Math.max(700, Math.round(incident.radiusM * 1.8)),
    description: 'Área marcada pelo usuário para ser evitada.',
    source: 'avoid_request',
    recentIncidents: 0,
    incidentId: incident.id,
  };
}

/**
 * Exposição de um segmento a uma zona:
 *  - dentro do raio de perigo → peso do nível (1.0 para crítico);
 *  - no anel de atenção → decai linearmente de 60% do peso até 0.
 */
export function zoneExposure(a: GeoPoint, b: GeoPoint, zone: RiskZone): number {
  const d = distancePointToSegmentM(zone.center, a, b);
  const w = LEVEL_WEIGHT[zone.level];
  if (d <= zone.radiusM) return w;
  if (d >= zone.attentionRadiusM || zone.attentionRadiusM <= zone.radiusM) return 0;
  return w * 0.6 * (1 - (d - zone.radiusM) / (zone.attentionRadiusM - zone.radiusM));
}

const FLOW_WEIGHT = { low: 0.3, medium: 0.6, high: 0.95 } as const;

export function edgeConditions(edge: GraphEdge, graph: CityGraph, ctx: RoutingContext, zones: RiskZone[]): EdgeConditions {
  const a = graph.nodes.get(edge.from)!.point;
  const b = graph.nodes.get(edge.to)!.point;
  let risk = 0;
  const zoneIds: string[] = [];
  for (const z of zones) {
    const e = zoneExposure(a, b, z);
    if (e > 0) {
      risk = Math.max(risk, e);
      if (distancePointToSegmentM(z.center, a, b) <= z.radiusM) zoneIds.push(z.id);
    }
  }
  let crowd = edge.baseCrowd;
  let traffic = edge.baseTraffic;
  const mid = midpoint(a, b);
  for (const inc of ctx.incidents) {
    if (!isOpen(inc)) continue;
    const reach = inc.radiusM * 1.5;
    const d = haversineM(mid, inc.location);
    if (d > reach) continue;
    const falloff = 1 - d / reach;
    if (inc.category === 'crowd' || inc.crowdEstimate === 'high') {
      crowd = Math.max(crowd, FLOW_WEIGHT[inc.crowdEstimate] * (0.5 + 0.5 * falloff));
    }
    if (inc.category === 'traffic_hazard' || inc.trafficEstimate === 'high') {
      traffic = Math.max(traffic, FLOW_WEIGHT[inc.trafficEstimate] * (0.5 + 0.5 * falloff));
    }
  }
  return { risk: clamp01(risk), crowd: clamp01(crowd), traffic: clamp01(traffic), zoneIds };
}

/** Pré-calcula as condições de todas as arestas para um contexto (O(E·Z)). */
export function computeConditionMap(ctx: RoutingContext): Map<string, EdgeConditions> {
  const zones = [...ctx.zones, ...incidentsToZones(ctx.incidents), ...(ctx.avoidZones ?? [])];
  const map = new Map<string, EdgeConditions>();
  for (const e of ctx.graph.edges) map.set(e.id, edgeConditions(e, ctx.graph, ctx, zones));
  return map;
}

export function edgeCost(edge: GraphEdge, c: EdgeConditions, w: Pick<ProfileWeights, 'risk' | 'crowd' | 'traffic'>): number {
  return edge.lengthM * (1 + w.risk * c.risk + w.crowd * c.crowd + w.traffic * c.traffic);
}

/** Dijkstra com fila de prioridade (heap binário). Retorna a sequência de nós ou null. */
export function findPath(
  graph: CityGraph,
  fromId: string,
  toId: string,
  cost: (edge: GraphEdge) => number,
): string[] | null {
  if (!graph.nodes.has(fromId) || !graph.nodes.has(toId)) return null;
  if (fromId === toId) return [fromId];
  const dist = new Map<string, number>([[fromId, 0]]);
  const prev = new Map<string, string>();
  const heap: [number, string][] = [[0, fromId]];
  const push = (item: [number, string]) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p]![0] <= heap[i]![0]) break;
      [heap[p], heap[i]] = [heap[i]!, heap[p]!];
      i = p;
    }
  };
  const pop = (): [number, string] | undefined => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0 && last) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && heap[l]![0] < heap[m]![0]) m = l;
        if (r < heap.length && heap[r]![0] < heap[m]![0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i]!, heap[m]!];
        i = m;
      }
    }
    return top;
  };

  const visited = new Set<string>();
  for (let item = pop(); item; item = pop()) {
    const [d, u] = item;
    if (visited.has(u)) continue;
    visited.add(u);
    if (u === toId) break;
    for (const { edge, to } of graph.adjacency.get(u) ?? []) {
      if (visited.has(to)) continue;
      const nd = d + cost(edge);
      if (nd < (dist.get(to) ?? Infinity)) {
        dist.set(to, nd);
        prev.set(to, u);
        push([nd, to]);
      }
    }
  }
  if (!visited.has(toId)) return null;
  const path = [toId];
  while (path[0] !== fromId) path.unshift(prev.get(path[0]!)!);
  return path;
}

/** Fórmula explicável do safetyScore (0–100). */
export function computeSafetyScore(
  metrics: { avgRisk: number; maxRisk: number; avgCrowd: number; avgTraffic: number },
  prefs: Pick<RoutePreferences, 'crowdSensitivity' | 'trafficSensitivity'>,
): { score: number; penalties: RouteEvaluation['penalties'] } {
  const risk = SCORE_WEIGHTS.risk * clamp01(0.6 * metrics.avgRisk + 0.4 * metrics.maxRisk);
  const crowd = SCORE_WEIGHTS.crowd * clamp01(metrics.avgCrowd) * clamp01(prefs.crowdSensitivity);
  const traffic = SCORE_WEIGHTS.traffic * clamp01(metrics.avgTraffic) * clamp01(prefs.trafficSensitivity);
  const score = Math.max(0, Math.min(100, Math.round(100 - risk - crowd - traffic)));
  return { score, penalties: { risk: round1(risk), crowd: round1(crowd), traffic: round1(traffic) } };
}

const WALK_KMH = 4.8;
const DRIVE_KMH = 32;

export function evaluateRoute(nodeIds: string[], ctx: RoutingContext, conditions = computeConditionMap(ctx)): RouteEvaluation {
  const { graph, preferences } = ctx;
  let distanceM = 0;
  let etaH = 0;
  let riskSum = 0;
  let crowdSum = 0;
  let trafficSum = 0;
  let maxRisk = 0;
  const zones = new Set<string>();
  for (let i = 1; i < nodeIds.length; i++) {
    const edge = graph.adjacency.get(nodeIds[i - 1]!)?.find((n) => n.to === nodeIds[i])?.edge;
    if (!edge) throw new Error(`Trecho inexistente entre ${nodeIds[i - 1]} e ${nodeIds[i]}`);
    const c = conditions.get(edge.id)!;
    const len = edge.lengthM;
    distanceM += len;
    riskSum += c.risk * len;
    crowdSum += c.crowd * len;
    trafficSum += c.traffic * len;
    maxRisk = Math.max(maxRisk, c.risk);
    c.zoneIds.forEach((z) => zones.add(z));
    const speed = preferences.mode === 'walk' ? WALK_KMH * (1 - 0.25 * c.crowd) : DRIVE_KMH * (1 - 0.65 * c.traffic);
    etaH += len / 1000 / speed;
  }
  const avg = (s: number) => (distanceM > 0 ? s / distanceM : 0);
  const metrics = { avgRisk: avg(riskSum), maxRisk, avgCrowd: avg(crowdSum), avgTraffic: avg(trafficSum) };
  const { score, penalties } = computeSafetyScore(metrics, preferences);

  const warnings: string[] = [];
  if (maxRisk >= LEVEL_WEIGHT.high) warnings.push('Atravessa zona de risco alto ou crítico');
  else if (maxRisk >= LEVEL_WEIGHT.medium * 0.6) warnings.push('Passa pelo raio de atenção de zona de risco');
  if (metrics.avgCrowd >= 0.55) warnings.push('Trechos com fluxo intenso de pessoas');
  if (metrics.avgTraffic >= 0.6) warnings.push('Trânsito intenso no trajeto');

  return {
    distanceM: Math.round(distanceM),
    etaMin: Math.max(1, Math.round(etaH * 60)),
    avgRisk: round1(metrics.avgRisk * 100) / 100,
    maxRisk: round1(maxRisk * 100) / 100,
    avgCrowd: round1(metrics.avgCrowd * 100) / 100,
    avgTraffic: round1(metrics.avgTraffic * 100) / 100,
    safetyScore: score,
    penalties,
    zonesCrossed: [...zones],
    warnings,
  };
}

/**
 * Calcula as rotas candidatas entre origem e destino, uma por perfil, removendo
 * duplicatas (rotas idênticas acumulam os perfis) e marcando a recomendada
 * (maior safetyScore; empate → menor distância).
 */
export function computeRoutes(
  origin: GeoPoint,
  destination: GeoPoint,
  ctx: RoutingContext,
  profiles: RouteProfile[] = ALL_PROFILES,
): RouteCandidate[] {
  const from = nearestNode(ctx.graph, origin);
  const to = nearestNode(ctx.graph, destination);
  const conditions = computeConditionMap(ctx);
  const byKey = new Map<string, RouteCandidate>();

  for (const profile of profiles) {
    const w = PROFILE_WEIGHTS[profile];
    const path = findPath(ctx.graph, from.id, to.id, (e) => edgeCost(e, conditions.get(e.id)!, w));
    if (!path) continue;
    const key = path.join('>');
    const existing = byKey.get(key);
    if (existing) {
      existing.profiles.push(profile);
      continue;
    }
    byKey.set(key, {
      id: `route-${profile}`,
      profiles: [profile],
      label: w.label,
      nodeIds: path,
      points: [origin, ...path.map((id) => ctx.graph.nodes.get(id)!.point), destination],
      evaluation: evaluateRoute(path, ctx, conditions),
      recommended: false,
    });
  }

  const list = [...byKey.values()];
  for (const c of list) {
    if (c.profiles.length > 1) c.label = c.profiles.map((p) => PROFILE_WEIGHTS[p].label).join(' · ');
  }
  const best = [...list].sort(
    (a, b) => b.evaluation.safetyScore - a.evaluation.safetyScore || a.evaluation.distanceM - b.evaluation.distanceM,
  )[0];
  if (best) best.recommended = true;
  return list;
}

export function scoreBand(score: number): { label: string; tone: 'safe' | 'warn' | 'danger' } {
  if (score >= 75) return { label: 'Segura', tone: 'safe' };
  if (score >= 50) return { label: 'Atenção', tone: 'warn' };
  return { label: 'Arriscada', tone: 'danger' };
}
