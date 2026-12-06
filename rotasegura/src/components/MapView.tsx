import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useState } from 'react';
import { Circle, MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { MAP_CENTER } from '../data/seed';
import type { RouteCandidate } from '../services/routeEngine';
import type { GeoPoint, Incident, RiskZone } from '../types';
import { SEVERITY_COLOR } from './theme';

const TILE_URL = (import.meta.env.VITE_TILE_URL as string | undefined) || 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const TILE_ATTR =
  (import.meta.env.VITE_TILE_ATTRIBUTION as string | undefined) || '&copy; OpenStreetMap contributors &copy; CARTO';

const CHIP: Partial<Record<Incident['category'], string>> = {
  live_alert: 'Alerta ao vivo',
  traffic_hazard: 'Perigo de trânsito',
  crowd: 'Aglomeração',
  fire: 'Incêndio',
  risk_zone: 'Zona de risco',
  environmental: 'Risco ambiental',
  medical: 'Atendimento',
  sos: 'S.O.S',
};

function incidentIcon(i: Incident) {
  const color = i.category === 'traffic_hazard' ? '#f5c518' : SEVERITY_COLOR[i.severity];
  const text = i.category === 'traffic_hazard' ? '#111' : '#fff';
  return L.divIcon({
    className: '',
    html: `<div class="vg-chip" style="background:${color};color:${text}">⚠ ${CHIP[i.category] ?? 'Alerta'}</div>`,
    iconSize: [0, 0],
  });
}

const userIcon = L.divIcon({ className: '', html: '<div class="vg-user"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
const destIcon = L.divIcon({ className: '', html: '<div class="vg-dest">◎</div>', iconSize: [24, 24], iconAnchor: [12, 12] });

function ClickHandler({ onClick }: { onClick: (p: GeoPoint) => void }) {
  useMapEvents({ click: (e) => onClick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

function FitRoute({ route, focus }: { route?: RouteCandidate; focus?: GeoPoint }) {
  const map = useMap();
  useEffect(() => {
    if (route) map.fitBounds(L.latLngBounds(route.points.map((p) => [p.lat, p.lng])), {
        // O painel de rotas cobre ~45% inferior da tela: reserva espaço para a rota ficar visível.
        paddingTopLeft: [30, 90],
        paddingBottomRight: [60, Math.round(map.getSize().y * 0.45) + 20],
      });
    else if (focus) map.setView([focus.lat, focus.lng], 15);
  }, [map, route, focus]);
  return null;
}

export interface MapViewProps {
  zones: RiskZone[];
  incidents: Incident[];
  routes: RouteCandidate[];
  selectedRouteId?: string;
  origin: GeoPoint;
  destination?: GeoPoint;
  showZones: boolean;
  focus?: GeoPoint;
  onMapClick: (p: GeoPoint) => void;
  onIncidentClick: (id: string) => void;
}

export default function MapView(props: MapViewProps) {
  const [offline, setOffline] = useState(typeof navigator !== 'undefined' && !navigator.onLine);
  const selected = props.routes.find((r) => r.id === props.selectedRouteId);
  const others = useMemo(() => props.routes.filter((r) => r.id !== props.selectedRouteId), [props.routes, props.selectedRouteId]);

  return (
    <div className={`relative h-full w-full ${offline ? 'vg-offline' : ''}`}>
      <MapContainer center={[MAP_CENTER.lat, MAP_CENTER.lng]} zoom={13} zoomControl={false} className="h-full w-full" attributionControl>
        {!offline && <TileLayer url={TILE_URL} attribution={TILE_ATTR} eventHandlers={{ tileerror: () => setOffline(true) }} />}
        <ClickHandler onClick={props.onMapClick} />
        <FitRoute route={selected} focus={props.focus} />
        {props.showZones &&
          props.zones.map((z) => (
            <Circle
              key={`att-${z.id}`}
              center={[z.center.lat, z.center.lng]}
              radius={z.attentionRadiusM}
              pathOptions={{ color: SEVERITY_COLOR[z.level], weight: 1, dashArray: '4 6', fillOpacity: 0.04 }}
            />
          ))}
        {props.showZones &&
          props.zones.map((z) => (
            <Circle
              key={z.id}
              center={[z.center.lat, z.center.lng]}
              radius={z.radiusM}
              pathOptions={{ color: SEVERITY_COLOR[z.level], weight: 1.5, fillOpacity: z.source === 'avoid_request' ? 0.3 : 0.18 }}
            />
          ))}
        {others.map((r) => (
          <Polyline key={r.id} positions={r.points.map((p) => [p.lat, p.lng])} pathOptions={{ color: '#7d8597', weight: 4, opacity: 0.5, dashArray: '6 8' }} />
        ))}
        {selected && (
          <Polyline positions={selected.points.map((p) => [p.lat, p.lng])} pathOptions={{ color: '#2f6bff', weight: 6, opacity: 0.95 }} />
        )}
        {props.incidents.map((i) => (
          <Marker
            key={i.id}
            position={[i.location.lat, i.location.lng]}
            icon={incidentIcon(i)}
            eventHandlers={{ click: () => props.onIncidentClick(i.id) }}
          />
        ))}
        <Marker position={[props.origin.lat, props.origin.lng]} icon={userIcon} />
        {props.destination && <Marker position={[props.destination.lat, props.destination.lng]} icon={destIcon} />}
      </MapContainer>
      {offline && (
        <div className="bg-panel/90 text-muted pointer-events-none absolute top-[4.6rem] left-3 z-[500] rounded-full px-3 py-1 text-[10px]">
          Mapa base offline — camadas de risco e rotas continuam ativas
        </div>
      )}
    </div>
  );
}
