import { describe, expect, it } from 'vitest';
import {
  DEMO_USER,
  authenticate,
  demoSession,
  hashPassword,
  isValidEmail,
  passwordProblems,
  randomSalt,
  registerUser,
} from '../../src/services/authService';
import type { StoredUser } from '../../src/types';

describe('authService', () => {
  it('valida e-mails', () => {
    expect(isValidEmail('ana@exemplo.com')).toBe(true);
    expect(isValidEmail('ana@exemplo')).toBe(false);
    expect(isValidEmail('sem-arroba.com')).toBe(false);
  });

  it('aponta problemas de senha fraca', () => {
    expect(passwordProblems('abc')).toEqual(['mínimo de 8 caracteres', 'ao menos um número']);
    expect(passwordProblems('12345678')).toEqual(['ao menos uma letra']);
    expect(passwordProblems('Segura2026')).toEqual([]);
  });

  it('hash é determinístico para o mesmo salt e muda com salt diferente', async () => {
    const a = await hashPassword('Segura2026', 'salt1');
    expect(a).toHaveLength(64);
    expect(await hashPassword('Segura2026', 'salt1')).toBe(a);
    expect(await hashPassword('Segura2026', 'salt2')).not.toBe(a);
    expect(randomSalt()).not.toBe(randomSalt());
  });

  it('registra usuário sem armazenar a senha em texto puro e autentica', async () => {
    const res = await registerUser([], { name: 'Ana', email: 'Ana@Exemplo.com', password: 'Segura2026' });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const user = res.value;
    expect(user.email).toBe('ana@exemplo.com');
    expect(JSON.stringify(user)).not.toContain('Segura2026');
    const users: StoredUser[] = [user];
    const ok = await authenticate(users, 'ANA@exemplo.com', 'Segura2026');
    expect(ok.ok && ok.value.userId).toBe(user.id);
    const bad = await authenticate(users, 'ana@exemplo.com', 'errada123');
    expect(bad).toEqual({ ok: false, error: 'E-mail ou senha incorretos.' });
  });

  it('não revela se o e-mail existe (mesma mensagem)', async () => {
    const res = await authenticate([], 'ninguem@exemplo.com', 'qualquer1');
    expect(res).toEqual({ ok: false, error: 'E-mail ou senha incorretos.' });
  });

  it.each([
    [{ name: 'A', email: 'a@b.com', password: 'Segura2026' }, /nome/],
    [{ name: 'Ana', email: 'invalido', password: 'Segura2026' }, /E-mail inválido/],
    [{ name: 'Ana', email: 'a@b.com', password: 'fraca' }, /senha precisa/],
  ])('rejeita cadastro inválido %#', async (input, msg) => {
    const res = await registerUser([], input);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toMatch(msg);
  });

  it('rejeita e-mail duplicado', async () => {
    const first = await registerUser([], { name: 'Ana', email: 'a@b.com', password: 'Segura2026' });
    if (!first.ok) throw new Error('setup');
    const dup = await registerUser([first.value], { name: 'Ana 2', email: 'A@B.com', password: 'Segura2026' });
    expect(dup.ok).toBe(false);
  });

  it('sessão de demonstração é marcada como demo', () => {
    const s = demoSession();
    expect(s.isDemo).toBe(true);
    expect(s.email).toBe(DEMO_USER.email);
  });
});
