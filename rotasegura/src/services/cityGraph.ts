import type { Bounds, GeoPoint } from '../types';
import { haversineM } from './geo';
import { createRng } from './random';

/**
 * Grafo viário urbano SIMULADO.
 *
 * O MVP não depende de um serviço externo de roteamento: a cidade é modelada como
 * uma malha (grid) de interseções conectadas por trechos de via, com vias arteriais
 * (mais trânsito), polos de concentração de pessoas e diagonais locais. Isso torna
 * o algoritmo explicável, determinístico e testável (ver ADR-002).
 */

export type RoadClass = 'arterial' | 'collector' | 'local';

export interface GraphNode {
  id: string;
  row: number;
  col: number;
  point: GeoPoint;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  name: string;
  roadClass: RoadClass;
  lengthM: number;
  /** 0..1 — fluxo de pessoas basal no trecho. */
  baseCrowd: number;
  /** 0..1 — congestionamento basal no trecho. */
  baseTraffic: number;
}

export interface CrowdHub {
  label: string;
  center: GeoPoint;
  radiusM: number;
  intensity: number;
}

export interface CityGraphConfig {
  bounds: Bounds;
  rows: number;
  cols: number;
  arterialRows: number[];
  arterialCols: number[];
  hubs: CrowdHub[];
  seed: number;
  /** Probabilidade de existir uma diagonal local em cada quarteirão. */
  diagonalChance: number;
}

export interface Neighbor {
  edge: GraphEdge;
  to: string;
}

export interface CityGraph {
  config: CityGraphConfig;
  nodes: Map<string, GraphNode>;
  edges: GraphEdge[];
  edgeById: Map<string, GraphEdge>;
  adjacency: Map<string, Neighbor[]>;
}

export const nodeId = (row: number, col: number) => `n${row}_${col}`;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function buildCityGraph(config: CityGraphConfig): CityGraph {
  const { bounds, rows, cols } = config;
  if (rows < 2 || cols < 2) throw new Error('A malha precisa de pelo menos 2x2 interseções.');
  const rng = createRng(config.seed);
  const nodes = new Map<string, GraphNode>();
  const latStep = (bounds.north - bounds.south) / (rows - 1);
  const lngStep = (bounds.east - bounds.west) / (cols - 1);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Pequena irregularidade determinística para a malha não parecer um tabuleiro perfeito.
      const jitterLat = (rng() - 0.5) * latStep * 0.18;
      const jitterLng = (rng() - 0.5) * lngStep * 0.18;
      const onEdge = r === 0 || c === 0 || r === rows - 1 || c === cols - 1;
      nodes.set(nodeId(r, c), {
        id: nodeId(r, c),
        row: r,
        col: c,
        point: {
          lat: bounds.south + r * latStep + (onEdge ? 0 : jitterLat),
          lng: bounds.west + c * lngStep + (onEdge ? 0 : jitterLng),
        },
      });
    }
  }

  const edges: GraphEdge[] = [];
  const crowdAt = (p: GeoPoint) =>
    config.hubs.reduce((acc, hub) => {
      const d = haversineM(p, hub.center);
      return acc + hub.intensity * Math.max(0, 1 - d / hub.radiusM);
    }, 0);

  const addEdge = (a: GraphNode, b: GraphNode, roadClass: RoadClass, name: string) => {
    const mid = { lat: (a.point.lat + b.point.lat) / 2, lng: (a.point.lng + b.point.lng) / 2 };
    const trafficBase = roadClass === 'arterial' ? 0.55 : roadClass === 'collector' ? 0.3 : 0.05;
    const trafficSpread = roadClass === 'arterial' ? 0.35 : roadClass === 'collector' ? 0.3 : 0.2;
    const crowdBase = roadClass === 'arterial' ? 0.15 : 0.05;
    edges.push({
      id: `e_${a.id}_${b.id}`,
      from: a.id,
      to: b.id,
      name,
      roadClass,
      lengthM: haversineM(a.point, b.point),
      baseTraffic: clamp01(trafficBase + rng() * trafficSpread),
      baseCrowd: clamp01(crowdBase + rng() * 0.15 + crowdAt(mid)),
    });
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const here = nodes.get(nodeId(r, c))!;
      if (c + 1 < cols) {
        const isArterial = config.arterialRows.includes(r);
        const cls: RoadClass = isArterial ? 'arterial' : r % 2 === 0 ? 'collector' : 'local';
        addEdge(here, nodes.get(nodeId(r, c + 1))!, cls, isArterial ? `Eixo L-${r}` : `Rua ${r}-${String.fromCharCode(65 + c)}`);
      }
      if (r + 1 < rows) {
        const isArterial = config.arterialCols.includes(c);
        const cls: RoadClass = isArterial ? 'arterial' : c % 2 === 0 ? 'collector' : 'local';
        addEdge(here, nodes.get(nodeId(r + 1, c))!, cls, isArterial ? `Eixo N-${c}` : `Av. ${String.fromCharCode(65 + c)}${r}`);
      }
      if (r + 1 < rows && c + 1 < cols && rng() < config.diagonalChance) {
        const diag = rng() < 0.5;
        const a = diag ? here : nodes.get(nodeId(r, c + 1))!;
        const b = diag ? nodes.get(nodeId(r + 1, c + 1))! : nodes.get(nodeId(r + 1, c))!;
        addEdge(a, b, 'local', `Travessa ${r}${c}`);
      }
    }
  }

  const adjacency = new Map<string, Neighbor[]>();
  for (const id of nodes.keys()) adjacency.set(id, []);
  for (const e of edges) {
    adjacency.get(e.from)!.push({ edge: e, to: e.to });
    adjacency.get(e.to)!.push({ edge: e, to: e.from });
  }

  return { config, nodes, edges, edgeById: new Map(edges.map((e) => [e.id, e])), adjacency };
}

export function nearestNode(graph: CityGraph, p: GeoPoint): GraphNode {
  let best: GraphNode | undefined;
  let bestD = Infinity;
  for (const n of graph.nodes.values()) {
    const d = haversineM(p, n.point);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  if (!best) throw new Error('Grafo vazio.');
  return best;
}

/** Encontra a aresta que liga dois nós vizinhos (em qualquer sentido). */
export function edgeBetween(graph: CityGraph, a: string, b: string): GraphEdge | undefined {
  return graph.adjacency.get(a)?.find((n) => n.to === b)?.edge;
}
