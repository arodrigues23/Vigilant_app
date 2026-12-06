/**
 * Tipos de domínio do RotaSegura / VIGILANT-BR.
 * Rastreabilidade: docs/03-projeto-arquitetura-uml-dados.md (§ Modelo de dados).
 */

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Bounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type Severity = RiskLevel;
export type IncidentStatus = 'active' | 'in_progress' | 'resolved';
export type IncidentCategory =
  | 'live_alert'
  | 'risk_zone'
  | 'traffic_hazard'
  | 'crowd'
  | 'fire'
  | 'medical'
  | 'environmental'
  | 'sos';
export type FlowEstimate = 'low' | 'medium' | 'high';

/** Zona de risco: área circular com raio de perigo e raio de atenção (buffer). */
export interface RiskZone {
  id: string;
  name: string;
  level: RiskLevel;
  center: GeoPoint;
  radiusM: number;
  attentionRadiusM: number;
  description: string;
  source: 'historic' | 'incident' | 'avoid_request';
  /** Ocorrências registradas nos últimos 30 dias (simulado). */
  recentIncidents: number;
  /** Quando a zona é derivada de uma ocorrência. */
  incidentId?: string;
}

export interface IncidentLogEntry {
  id: string;
  at: string; // ISO-8601
  title: string;
  detail: string;
  kind: 'report' | 'update' | 'status' | 'dispatch' | 'system';
}

export interface Incident {
  id: string;
  code: string;
  title: string;
  category: IncidentCategory;
  severity: Severity;
  status: IncidentStatus;
  location: GeoPoint;
  locationLabel: string;
  description: string;
  crowdEstimate: FlowEstimate;
  trafficEstimate: FlowEstimate;
  radiusM: number;
  reportedAt: string;
  updatedAt: string;
  verifiedUnits: number;
  source: 'user' | 'sensor' | 'seed';
  environmentNote?: string;
  log: IncidentLogEntry[];
}

export interface IncidentInput {
  title: string;
  category: IncidentCategory;
  severity: Severity;
  location: GeoPoint;
  locationLabel: string;
  description: string;
  crowdEstimate: FlowEstimate;
  trafficEstimate: FlowEstimate;
}

export interface PlaceOfInterest {
  id: string;
  name: string;
  hint: string;
  point: GeoPoint;
}

export type TravelMode = 'walk' | 'drive';

export interface RoutePreferences {
  /** 0..1 — quanto o usuário quer evitar fluxo intenso de pessoas. */
  crowdSensitivity: number;
  /** 0..1 — quanto o usuário quer evitar trânsito de veículos. */
  trafficSensitivity: number;
  mode: TravelMode;
}

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface Session {
  userId: string;
  name: string;
  email: string;
  isDemo: boolean;
  startedAt: string;
}
