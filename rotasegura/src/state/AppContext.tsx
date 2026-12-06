import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';
import { CITY_CONFIG } from '../data/seed';
import { buildCityGraph, type CityGraph } from '../services/cityGraph';
import { loadState, saveState, type KeyValueStorage } from '../services/storage';
import { appReducer, initialAppState, toPersisted, type Action, type AppState } from './appReducer';

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  graph: CityGraph;
}

const AppContext = createContext<AppContextValue | null>(null);

// O grafo é imutável e derivado da configuração: construído uma única vez.
const graph = buildCityGraph(CITY_CONFIG);

export function AppProvider({ children, storage }: { children: ReactNode; storage?: KeyValueStorage }) {
  const [state, dispatch] = useReducer(appReducer, undefined, () => initialAppState(loadState(storage)));

  useEffect(() => {
    saveState(toPersisted(state), storage);
  }, [state, storage]);

  useEffect(() => {
    if (!state.toast) return;
    const t = setTimeout(() => dispatch({ type: 'DISMISS_TOAST' }), 3500);
    return () => clearTimeout(t);
  }, [state.toast]);

  const value = useMemo(() => ({ state, dispatch, graph }), [state]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de <AppProvider>.');
  return ctx;
}
