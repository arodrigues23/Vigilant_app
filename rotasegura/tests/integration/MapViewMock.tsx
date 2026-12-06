import type { MapViewProps } from '../../src/components/MapView';

/** Substitui o Leaflet no jsdom: expõe as props relevantes como DOM inspecionável. */
export default function MapViewMock(props: MapViewProps) {
  return (
    <div data-testid="map">
      <span data-testid="map-zones">{props.zones.length}</span>
      <span data-testid="map-incidents">{props.incidents.length}</span>
      <span data-testid="map-routes">{props.routes.length}</span>
      <span data-testid="map-avoid">{props.zones.filter((z) => z.source === 'avoid_request').length}</span>
      <button type="button" onClick={() => props.onMapClick({ lat: -15.77, lng: -47.86 })}>
        clicar-no-mapa
      </button>
      {props.incidents.map((i) => (
        <button key={i.id} type="button" onClick={() => props.onIncidentClick(i.id)}>
          marcador-{i.id}
        </button>
      ))}
    </div>
  );
}
