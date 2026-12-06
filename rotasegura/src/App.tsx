import { AlertsScreen } from './screens/AlertsScreen';
import { EmergencyScreen } from './screens/EmergencyScreen';
import { IncidentDetailScreen } from './screens/IncidentDetailScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MapScreen } from './screens/MapScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { useApp } from './state/AppContext';

const TOAST_TONE = { info: 'bg-panel', success: 'bg-[#123d2b]', danger: 'bg-[#4a1414]' } as const;

export default function App() {
  const { state, dispatch } = useApp();
  const v = state.view;
  let screen;
  if (!state.session || v.name === 'login') screen = <LoginScreen />;
  else if (v.name === 'map') screen = <MapScreen key={`${v.avoidIncidentId ?? ''}${v.focus?.lat ?? ''}`} />;
  else if (v.name === 'reports') screen = <EmergencyScreen />;
  else if (v.name === 'alerts') screen = <AlertsScreen />;
  else if (v.name === 'incident') screen = <IncidentDetailScreen id={v.id} />;
  else screen = <ProfileScreen />;

  return (
    <>
      {screen}
      {state.toast && (
        <div
          role="status"
          onClick={() => dispatch({ type: 'DISMISS_TOAST' })}
          className={`${TOAST_TONE[state.toast.tone]} border-line fixed inset-x-4 bottom-24 z-[3000] mx-auto max-w-sm rounded-xl border px-4 py-3 text-sm shadow-2xl`}
        >
          {state.toast.message}
        </div>
      )}
    </>
  );
}
