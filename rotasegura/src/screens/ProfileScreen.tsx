import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { SimulationNotice } from '../components/ui';
import { resetToSeed } from '../services/storage';
import { SCORE_WEIGHTS } from '../services/routeEngine';
import { toPersisted } from '../state/appReducer';
import { useApp } from '../state/AppContext';

export function ProfileScreen() {
  const { state, dispatch } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);
  const p = state.preferences;

  const slider = (key: 'crowdSensitivity' | 'trafficSensitivity', label: string, hint: string) => (
    <label className="block">
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-brand font-bold">{Math.round(p[key] * 100)}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        aria-label={label}
        value={Math.round(p[key] * 100)}
        onChange={(e) => dispatch({ type: 'SET_PREFERENCES', preferences: { [key]: Number(e.target.value) / 100 } })}
        className="accent-brand w-full"
      />
      <span className="text-muted text-[11px]">{hint}</span>
    </label>
  );

  return (
    <AppShell>
      <div className="space-y-5 px-4 pt-4 pb-4">
        <section className="bg-panel border-line rounded-2xl border p-4">
          <div className="text-muted text-[10px] tracking-wider uppercase">Perfil</div>
          <div className="text-lg font-bold">{state.session?.name}</div>
          <div className="text-muted text-sm">{state.session?.email}</div>
          {state.session?.isDemo && <div className="text-warn mt-1 text-xs">Sessão de demonstração</div>}
        </section>

        <section className="bg-panel border-line space-y-4 rounded-2xl border p-4" aria-label="Preferências de rota">
          <h2 className="font-bold">Preferências de rota</h2>
          {slider('crowdSensitivity', 'Evitar fluxo de pessoas', 'Quanto maior, mais a pontuação penaliza trechos movimentados.')}
          {slider('trafficSensitivity', 'Evitar trânsito de veículos', 'Quanto maior, mais a pontuação penaliza gargalos e congestionamentos.')}
          <div className="text-muted rounded-xl bg-black/30 p-3 text-[11px] leading-relaxed">
            <strong className="text-white">Como a pontuação é calculada:</strong> safetyScore = 100 − {SCORE_WEIGHTS.risk}·risco −{' '}
            {SCORE_WEIGHTS.crowd}·pessoas·preferência − {SCORE_WEIGHTS.traffic}·trânsito·preferência. O risco nunca deixa de ser considerado nas rotas
            sugeridas.
          </div>
        </section>

        <section className="bg-panel border-line space-y-3 rounded-2xl border p-4">
          <h2 className="font-bold">Dados de demonstração</h2>
          {!confirmReset ? (
            <button type="button" className="border-line w-full rounded-xl border py-2.5 text-sm" onClick={() => setConfirmReset(true)}>
              Restaurar dados padrão
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-warn text-sm">Isto apaga as ocorrências criadas e restaura o cenário inicial. Continuar?</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className="border-line rounded-xl border py-2 text-sm" onClick={() => setConfirmReset(false)}>
                  Cancelar
                </button>
                <button
                  type="button"
                  className="bg-alert rounded-xl py-2 text-sm font-bold"
                  onClick={() => {
                    dispatch({ type: 'REPLACE_DATA', data: resetToSeed(toPersisted(state)) });
                    dispatch({ type: 'SHOW_TOAST', message: 'Dados de demonstração restaurados.', tone: 'success' });
                    setConfirmReset(false);
                  }}
                >
                  Confirmar
                </button>
              </div>
            </div>
          )}
        </section>

        <button type="button" className="text-alert w-full py-2 text-sm font-semibold" onClick={() => dispatch({ type: 'LOGOUT' })}>
          Sair
        </button>
        <SimulationNotice />
        <p className="text-muted text-center text-[10px]">RotaSegura / VIGILANT-BR v1.0.0 • Projeto Integrador CEUB 2026/2</p>
      </div>
    </AppShell>
  );
}
