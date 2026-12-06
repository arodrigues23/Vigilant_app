import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { AppShell } from '../components/AppShell';
import { CrosshairIcon, LayersIcon, MicIcon, RouteIcon, SearchIcon, XIcon } from '../components/Icons';
import { CategoryIcon, ScoreRing, SimulationNotice } from '../components/ui';
import { DEFAULT_ORIGIN, PLACES } from '../data/seed';
import { formatDistance, haversineM } from '../services/geo';
import { relativeLabel } from '../services/incidentService';
import { PROFILE_WEIGHTS, avoidZoneFromIncident, computeRoutes, incidentsToZones, scoreBand } from '../services/routeEngine';
import { useApp } from '../state/AppContext';
import type { GeoPoint, TravelMode } from '../types';

const MapView = lazy(() => import('../components/MapView'));

interface Destination {
  label: string;
  point: GeoPoint;
}

export function MapScreen() {
  const { state, dispatch, graph } = useApp();
  const view = state.view.name === 'map' ? state.view : { name: 'map' as const };
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [destination, setDestination] = useState<Destination | undefined>();
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [showZones, setShowZones] = useState(true);
  const [focus, setFocus] = useState<GeoPoint | undefined>(view.focus);
  const inputRef = useRef<HTMLInputElement>(null);

  const avoidIncident = view.avoidIncidentId ? state.incidents.find((i) => i.id === view.avoidIncidentId) : undefined;
  const avoidZones = useMemo(() => (avoidIncident ? [avoidZoneFromIncident(avoidIncident)] : []), [avoidIncident]);
  const openIncidents = useMemo(() => state.incidents.filter((i) => i.status !== 'resolved'), [state.incidents]);
  const allZones = useMemo(
    () => [...state.riskZones, ...incidentsToZones(state.incidents), ...avoidZones],
    [state.riskZones, state.incidents, avoidZones],
  );

  const routes = useMemo(() => {
    if (!destination) return [];
    return computeRoutes(DEFAULT_ORIGIN, destination.point, {
      graph,
      zones: state.riskZones,
      incidents: state.incidents,
      preferences: state.preferences,
      avoidZones,
    });
  }, [destination, graph, state.riskZones, state.incidents, state.preferences, avoidZones]);

  const selected = routes.find((r) => r.id === selectedId) ?? routes.find((r) => r.recommended);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLACES.filter((p) => !q || `${p.name} ${p.hint}`.toLowerCase().includes(q));
  }, [query]);

  const chooseDestination = (d: Destination) => {
    setDestination(d);
    setSelectedId(undefined);
    setQuery(d.label);
    setSearching(false);
  };

  const clearRoute = () => {
    setDestination(undefined);
    setQuery('');
    setSelectedId(undefined);
    if (avoidIncident) dispatch({ type: 'NAVIGATE', view: { name: 'map' } });
  };

  const setMode = (mode: TravelMode) => dispatch({ type: 'SET_PREFERENCES', preferences: { mode } });

  return (
    <AppShell
      onSearch={() => {
        setSearching(true);
        inputRef.current?.focus();
      }}
    >
      <div className="relative h-[calc(100dvh-8.5rem)]">
        <Suspense fallback={<div className="bg-panel h-full w-full animate-pulse" />}>
          <MapView
            zones={allZones}
            incidents={openIncidents}
            routes={routes}
            selectedRouteId={selected?.id}
            origin={DEFAULT_ORIGIN}
            destination={destination?.point}
            showZones={showZones}
            focus={focus}
            onMapClick={(p) => chooseDestination({ label: 'Ponto marcado no mapa', point: p })}
            onIncidentClick={(id) => dispatch({ type: 'NAVIGATE', view: { name: 'incident', id } })}
          />
        </Suspense>

        {/* Barra de busca */}
        <div className="absolute inset-x-3 top-3 z-[600]">
          <div className="bg-panel/95 border-line flex items-center gap-2 rounded-2xl border px-3 shadow-lg">
            <SearchIcon size={18} className="text-muted" />
            <input
              ref={inputRef}
              aria-label="Para onde?"
              className="w-full bg-transparent py-3 text-sm outline-none"
              placeholder="Para onde?"
              value={query}
              onFocus={() => setSearching(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearching(true);
              }}
            />
            {destination ? (
              <button type="button" aria-label="Limpar destino" onClick={clearRoute} className="text-muted">
                <XIcon size={18} />
              </button>
            ) : (
              <MicIcon size={18} className="text-muted" />
            )}
          </div>
          {searching && (
            <ul className="bg-panel border-line mt-2 max-h-64 overflow-y-auto rounded-2xl border" role="listbox" aria-label="Sugestões de destino">
              {suggestions.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={false}
                    className="hover:bg-line w-full px-4 py-2.5 text-left"
                    onClick={() => chooseDestination({ label: p.name, point: p.point })}
                  >
                    <div className="text-sm">{p.name}</div>
                    <div className="text-muted text-[11px]">
                      {p.hint} • {formatDistance(haversineM(DEFAULT_ORIGIN, p.point))}
                    </div>
                  </button>
                </li>
              ))}
              {suggestions.length === 0 && <li className="text-muted px-4 py-3 text-sm">Nenhum destino encontrado. Toque no mapa para marcar um ponto.</li>}
            </ul>
          )}
        </div>

        {/* Controles flutuantes */}
        <div className="absolute top-20 right-3 z-[600] flex flex-col gap-2">
          <button
            type="button"
            aria-label={showZones ? 'Ocultar zonas de risco' : 'Mostrar zonas de risco'}
            aria-pressed={showZones}
            onClick={() => setShowZones((s) => !s)}
            className={`bg-panel border-line rounded-full border p-2.5 ${showZones ? 'text-brand' : 'text-muted'}`}
          >
            <LayersIcon size={18} />
          </button>
          <button
            type="button"
            aria-label="Centralizar na minha posição"
            onClick={() => setFocus({ ...DEFAULT_ORIGIN })}
            className="bg-panel border-line text-muted rounded-full border p-2.5"
          >
            <CrosshairIcon size={18} />
          </button>
        </div>

        {avoidIncident && (
          <div className="bg-alert/90 absolute inset-x-3 top-20 z-[550] mr-14 rounded-xl px-3 py-2 text-xs font-semibold">
            Evitando área: {avoidIncident.title}. {destination ? '' : 'Escolha um destino.'}
          </div>
        )}

        {/* Painel inferior: rotas ou feed ao vivo */}
        <section className="bg-panel/95 border-line absolute inset-x-0 bottom-0 z-[600] max-h-[45%] overflow-y-auto rounded-t-3xl border-t px-4 pt-2 pb-4">
          <div className="bg-line mx-auto mb-3 h-1 w-10 rounded-full" />
          {destination ? (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-bold">
                  <RouteIcon size={18} /> Rotas para {destination.label}
                </h2>
                <div className="bg-ink flex rounded-lg p-0.5 text-[11px]" role="group" aria-label="Modo de deslocamento">
                  {(['walk', 'drive'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={state.preferences.mode === m}
                      onClick={() => setMode(m)}
                      className={`rounded-md px-2 py-1 whitespace-nowrap ${state.preferences.mode === m ? 'bg-brand text-white' : 'text-muted'}`}
                    >
                      {m === 'walk' ? 'A pé' : 'Carro'}
                    </button>
                  ))}
                </div>
              </div>
              {routes.length === 0 && <p className="text-muted text-sm">Nenhuma rota encontrada.</p>}
              <ul className="space-y-2" aria-label="Rotas candidatas">
                {routes.map((r) => {
                  const band = scoreBand(r.evaluation.safetyScore);
                  const isSel = r.id === selected?.id;
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(r.id)}
                        aria-pressed={isSel}
                        className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left ${isSel ? 'border-brand bg-brand/10' : 'border-line bg-ink'}`}
                      >
                        <ScoreRing score={r.evaluation.safetyScore} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold">{r.label}</span>
                            {r.recommended && <span className="bg-safe/20 text-safe rounded px-1.5 py-0.5 text-[10px] font-bold">RECOMENDADA</span>}
                          </div>
                          <div className="text-muted text-xs">
                            {r.evaluation.etaMin} min • {formatDistance(r.evaluation.distanceM)} • {band.label}
                          </div>
                          <div className="text-muted mt-1 text-[11px]">
                            Penalidades — risco {r.evaluation.penalties.risk} · pessoas {r.evaluation.penalties.crowd} · trânsito{' '}
                            {r.evaluation.penalties.traffic}
                          </div>
                          {r.evaluation.warnings.map((w) => (
                            <div key={w} className="text-warn mt-0.5 text-[11px]">
                              ⚠ {w}
                            </div>
                          ))}
                          {r.profiles.includes('fastest') && r.profiles.length === 1 && (
                            <div className="text-muted mt-0.5 text-[11px] italic">{PROFILE_WEIGHTS.fastest.description}</div>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold">Feeds ao vivo</h2>
                <button type="button" className="text-brand text-xs" onClick={() => dispatch({ type: 'NAVIGATE', view: { name: 'reports' } })}>
                  Ver todos
                </button>
              </div>
              <ul className="flex gap-3 overflow-x-auto pb-2" aria-label="Feeds ao vivo">
                {openIncidents.map((i) => (
                  <li key={i.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'NAVIGATE', view: { name: 'incident', id: i.id } })}
                      className="relative flex h-28 w-44 flex-col justify-end overflow-hidden rounded-2xl bg-[linear-gradient(160deg,#1b2333,#0b0d12_60%),radial-gradient(circle_at_70%_20%,#ff7a1a55,transparent)] p-3 text-left"
                    >
                      <span className="bg-alert absolute top-2 left-2 rounded px-1.5 py-0.5 text-[9px] font-black">● AO VIVO</span>
                      <span className="text-muted absolute top-2 right-2">
                        <CategoryIcon category={i.category} size={14} />
                      </span>
                      <span className="line-clamp-1 text-sm font-semibold">{i.title}</span>
                      <span className="text-muted text-[10px]">
                        {i.locationLabel} • {relativeLabel(i.reportedAt)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <SimulationNotice compact />
            </div>
          )}
          <p className="text-muted mt-2 text-center text-[9px]">Mapa base © OpenStreetMap contributors © CARTO • Leaflet</p>
        </section>
      </div>
    </AppShell>
  );
}
