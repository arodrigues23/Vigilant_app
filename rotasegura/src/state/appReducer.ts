import type { GeoPoint, Incident, IncidentStatus, RoutePreferences, Session, StoredUser } from '../types';
import { addLogEntry, confirmIncident, transitionStatus } from '../services/incidentService';
import type { PersistedState } from '../services/storage';

export type View =
  | { name: 'login' }
  | { name: 'map'; avoidIncidentId?: string; focus?: GeoPoint }
  | { name: 'reports' }
  | { name: 'alerts' }
  | { name: 'incident'; id: string }
  | { name: 'profile' };

export interface Toast {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'danger';
}

export interface AppState extends PersistedState {
  view: View;
  toast: Toast | null;
}

export type Action =
  | { type: 'LOGIN'; session: Session }
  | { type: 'LOGOUT' }
  | { type: 'REGISTER_USER'; user: StoredUser }
  | { type: 'NAVIGATE'; view: View }
  | { type: 'ADD_INCIDENT'; incident: Incident }
  | { type: 'TRANSITION_STATUS'; id: string; to: IncidentStatus; now?: Date; note?: string }
  | { type: 'ADD_LOG'; id: string; title: string; detail: string; now?: Date }
  | { type: 'CONFIRM_INCIDENT'; id: string; now?: Date }
  | { type: 'TOGGLE_FOLLOW'; id: string }
  | { type: 'SET_PREFERENCES'; preferences: Partial<RoutePreferences> }
  | { type: 'REPLACE_DATA'; data: PersistedState }
  | { type: 'SHOW_TOAST'; message: string; tone?: Toast['tone'] }
  | { type: 'DISMISS_TOAST' };

export function initialAppState(persisted: PersistedState): AppState {
  return { ...persisted, view: persisted.session ? { name: 'map' } : { name: 'login' }, toast: null };
}

const mapIncident = (state: AppState, id: string, fn: (i: Incident) => Incident): AppState => ({
  ...state,
  incidents: state.incidents.map((i) => (i.id === id ? fn(i) : i)),
});

let toastSeq = 0;

/** Reducer puro (testável): toda mudança de estado do app passa por aqui. */
export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, session: action.session, view: { name: 'map' } };
    case 'LOGOUT':
      return { ...state, session: null, view: { name: 'login' } };
    case 'REGISTER_USER':
      return { ...state, users: [...state.users, action.user] };
    case 'NAVIGATE':
      if (!state.session && action.view.name !== 'login') return { ...state, view: { name: 'login' } };
      return { ...state, view: action.view };
    case 'ADD_INCIDENT':
      return { ...state, incidents: [action.incident, ...state.incidents] };
    case 'TRANSITION_STATUS':
      return mapIncident(state, action.id, (i) => transitionStatus(i, action.to, action.now, action.note));
    case 'ADD_LOG':
      return mapIncident(state, action.id, (i) => addLogEntry(i, action.title, action.detail, action.now));
    case 'CONFIRM_INCIDENT':
      return mapIncident(state, action.id, (i) => confirmIncident(i, action.now));
    case 'TOGGLE_FOLLOW': {
      const followed = state.followedIncidentIds.includes(action.id)
        ? state.followedIncidentIds.filter((x) => x !== action.id)
        : [...state.followedIncidentIds, action.id];
      return { ...state, followedIncidentIds: followed };
    }
    case 'SET_PREFERENCES':
      return { ...state, preferences: { ...state.preferences, ...action.preferences } };
    case 'REPLACE_DATA':
      return { ...state, ...action.data };
    case 'SHOW_TOAST':
      return { ...state, toast: { id: ++toastSeq, message: action.message, tone: action.tone ?? 'info' } };
    case 'DISMISS_TOAST':
      return { ...state, toast: null };
    default:
      return state;
  }
}

export function toPersisted(state: AppState): PersistedState {
  const { version, incidents, riskZones, users, preferences, followedIncidentIds, session } = state;
  return { version, incidents, riskZones, users, preferences, followedIncidentIds, session };
}
