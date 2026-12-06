import { describe, expect, it } from 'vitest';
import { demoSession } from '../../src/services/authService';
import { createSeedState } from '../../src/services/storage';
import { appReducer, initialAppState, toPersisted, type AppState } from '../../src/state/appReducer';
import { FIXED_NOW, incident } from '../helpers';

const loggedIn = (): AppState => appReducer(initialAppState(createSeedState(FIXED_NOW)), { type: 'LOGIN', session: demoSession(FIXED_NOW) });

describe('appReducer', () => {
  it('estado inicial sem sessão abre o login; com sessão abre o mapa', () => {
    const seed = createSeedState(FIXED_NOW);
    expect(initialAppState(seed).view.name).toBe('login');
    expect(initialAppState({ ...seed, session: demoSession() }).view.name).toBe('map');
  });

  it('LOGIN/LOGOUT alternam sessão e tela', () => {
    const s = loggedIn();
    expect(s.session?.isDemo).toBe(true);
    expect(s.view.name).toBe('map');
    const out = appReducer(s, { type: 'LOGOUT' });
    expect(out.session).toBeNull();
    expect(out.view.name).toBe('login');
  });

  it('NAVIGATE é protegido: sem sessão sempre volta ao login', () => {
    const anon = initialAppState(createSeedState(FIXED_NOW));
    expect(appReducer(anon, { type: 'NAVIGATE', view: { name: 'reports' } }).view.name).toBe('login');
    expect(appReducer(loggedIn(), { type: 'NAVIGATE', view: { name: 'incident', id: 'x' } }).view).toEqual({ name: 'incident', id: 'x' });
  });

  it('ADD_INCIDENT insere no topo; TRANSITION/ADD_LOG/CONFIRM atualizam só o alvo', () => {
    let s = appReducer(loggedIn(), { type: 'ADD_INCIDENT', incident: incident({ id: 'novo' }) });
    expect(s.incidents[0]!.id).toBe('novo');
    const before = s.incidents[1];
    s = appReducer(s, { type: 'TRANSITION_STATUS', id: 'novo', to: 'in_progress', now: FIXED_NOW });
    s = appReducer(s, { type: 'ADD_LOG', id: 'novo', title: 'Equipe', detail: 'ok', now: FIXED_NOW });
    s = appReducer(s, { type: 'CONFIRM_INCIDENT', id: 'novo', now: FIXED_NOW });
    const target = s.incidents[0]!;
    expect(target.status).toBe('in_progress');
    expect(target.log).toHaveLength(3);
    expect(target.verifiedUnits).toBe(1);
    expect(s.incidents[1]).toBe(before);
  });

  it('TOGGLE_FOLLOW adiciona e remove', () => {
    let s = appReducer(loggedIn(), { type: 'TOGGLE_FOLLOW', id: 'inc-001' });
    expect(s.followedIncidentIds).toEqual(['inc-001']);
    s = appReducer(s, { type: 'TOGGLE_FOLLOW', id: 'inc-001' });
    expect(s.followedIncidentIds).toEqual([]);
  });

  it('SET_PREFERENCES faz merge parcial', () => {
    const s = appReducer(loggedIn(), { type: 'SET_PREFERENCES', preferences: { crowdSensitivity: 1 } });
    expect(s.preferences.crowdSensitivity).toBe(1);
    expect(s.preferences.trafficSensitivity).toBe(0.5);
  });

  it('toasts e REGISTER_USER/REPLACE_DATA', () => {
    let s = appReducer(loggedIn(), { type: 'SHOW_TOAST', message: 'oi' });
    expect(s.toast?.tone).toBe('info');
    s = appReducer(s, { type: 'DISMISS_TOAST' });
    expect(s.toast).toBeNull();
    s = appReducer(s, { type: 'REGISTER_USER', user: { id: 'u', name: 'A', email: 'a@b.com', passwordHash: 'h', salt: 's', createdAt: '' } });
    expect(s.users).toHaveLength(1);
    s = appReducer(s, { type: 'REPLACE_DATA', data: { ...toPersisted(s), incidents: [] } });
    expect(s.incidents).toEqual([]);
  });

  it('toPersisted remove estado efêmero de UI', () => {
    const p = toPersisted(loggedIn());
    expect(p).not.toHaveProperty('view');
    expect(p).not.toHaveProperty('toast');
  });

  it('ação desconhecida não altera o estado', () => {
    const s = loggedIn();
    expect(appReducer(s, { type: 'NOPE' } as never)).toBe(s);
  });
});
