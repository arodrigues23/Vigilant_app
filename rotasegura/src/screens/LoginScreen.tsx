import { useState, type FormEvent } from 'react';
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, ShieldIcon } from '../components/Icons';
import { SimulationNotice } from '../components/ui';
import { authenticate, demoSession, isValidEmail, registerUser } from '../services/authService';
import { useApp } from '../state/AppContext';

const DEMO_ENABLED = (import.meta.env.VITE_ENABLE_DEMO_LOGIN ?? 'true') !== 'false';

const inputWrap = 'bg-panel border-line focus-within:border-brand flex items-center gap-2 rounded-xl border px-3';
const inputCls = 'w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted/60';

export function LoginScreen() {
  const { state, dispatch } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) return setError('Informe um e-mail válido.');
    if (!password) return setError('Informe a senha.');
    setBusy(true);
    try {
      if (mode === 'register') {
        const res = await registerUser(state.users, { name, email, password });
        if (!res.ok) return setError(res.error);
        dispatch({ type: 'REGISTER_USER', user: res.value });
        dispatch({
          type: 'LOGIN',
          session: { userId: res.value.id, name: res.value.name, email: res.value.email, isDemo: false, startedAt: new Date().toISOString() },
        });
        dispatch({ type: 'SHOW_TOAST', message: `Conta criada. Bem-vindo(a), ${res.value.name}!`, tone: 'success' });
      } else {
        const res = await authenticate(state.users, email, password);
        if (!res.ok) return setError(res.error);
        dispatch({ type: 'LOGIN', session: res.value });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-ink mx-auto flex min-h-dvh max-w-md flex-col px-6 py-5">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-black tracking-widest">
          <ShieldIcon size={18} /> VIGILANT
        </div>
        <span className="text-muted text-[10px] tracking-widest">ROTASEGURA</span>
      </div>

      <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[radial-gradient(circle,#2a3346_0%,#0d1018_70%)] shadow-[0_0_40px_rgba(47,107,255,.35)]">
        <LockIcon size={36} className="text-brand" />
      </div>
      <h1 className="text-center text-2xl font-bold">{mode === 'login' ? 'Acesso Seguro' : 'Criar Conta'}</h1>
      <p className="text-muted mb-8 text-center text-sm">
        {mode === 'login' ? 'Identifique-se para entrar na rede de rotas seguras.' : 'Cadastre-se para registrar e acompanhar ocorrências.'}
      </p>

      <form onSubmit={submit} noValidate className="space-y-4">
        {mode === 'register' && (
          <label className="block text-xs">
            <span className="text-muted mb-1.5 block">Nome</span>
            <div className={inputWrap}>
              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" />
            </div>
          </label>
        )}
        <label className="block text-xs">
          <span className="text-muted mb-1.5 block">E-mail</span>
          <div className={inputWrap}>
            <MailIcon size={16} className="text-muted" />
            <input
              className={inputCls}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
            />
          </div>
        </label>
        <label className="block text-xs">
          <span className="text-muted mb-1.5 block">Senha</span>
          <div className={inputWrap}>
            <LockIcon size={16} className="text-muted" />
            <input
              className={inputCls}
              type={showPwd ? 'text' : 'password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
            />
            <button type="button" aria-label={showPwd ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setShowPwd((s) => !s)} className="text-muted">
              {showPwd ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
            </button>
          </div>
        </label>
        {mode === 'login' && (
          <div className="text-right">
            <button
              type="button"
              className="text-brand text-xs"
              onClick={() => dispatch({ type: 'SHOW_TOAST', message: 'Recuperação de senha não está disponível nesta simulação.' })}
            >
              Esqueceu a senha?
            </button>
          </div>
        )}
        {error && (
          <p role="alert" className="text-alert text-sm">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="bg-brand w-full rounded-xl py-3.5 font-semibold text-white shadow-[0_8px_24px_rgba(47,107,255,.35)] disabled:opacity-60"
        >
          {mode === 'login' ? 'Entrar' : 'Criar e entrar'}
        </button>
      </form>

      <div className="text-muted my-5 flex items-center gap-3 text-xs">
        <span className="bg-line h-px flex-1" /> OU <span className="bg-line h-px flex-1" />
      </div>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setMode((m) => (m === 'login' ? 'register' : 'login'));
        }}
        className="border-line w-full rounded-xl border py-3 text-sm font-semibold"
      >
        {mode === 'login' ? 'Criar Conta' : 'Já tenho conta'}
      </button>
      {DEMO_ENABLED && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'LOGIN', session: demoSession() })}
          className="text-brand mt-3 w-full rounded-xl py-2 text-sm font-semibold underline-offset-4 hover:underline"
        >
          Acesso de demonstração (avaliação acadêmica)
        </button>
      )}
      <div className="mt-auto space-y-3 pt-8">
        <SimulationNotice compact />
        <p className="text-muted flex items-center justify-center gap-1 text-[11px]">
          <LockIcon size={12} /> Senhas com hash SHA-256 + salt • dados apenas neste dispositivo
        </p>
      </div>
    </div>
  );
}
