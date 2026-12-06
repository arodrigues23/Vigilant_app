import type { Session, StoredUser } from '../types';
import { generateId } from './random';

/**
 * Autenticação local do MVP (ADR-001/ADR-003).
 * Senhas nunca são armazenadas em texto puro: SHA-256 com salt aleatório por usuário
 * (Web Crypto API). Em produção, a autenticação iria para um backend com
 * algoritmo de derivação lento (Argon2/bcrypt) — registrado como débito técnico.
 */

export const DEMO_USER = {
  id: 'user-demo',
  name: 'Operador Demo',
  email: 'operador@vigilant.demo',
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (email: string) => EMAIL_RE.test(email.trim());

export function passwordProblems(password: string): string[] {
  const problems: string[] = [];
  if (password.length < 8) problems.push('mínimo de 8 caracteres');
  if (!/[A-Za-z]/.test(password)) problems.push('ao menos uma letra');
  if (!/\d/.test(password)) problems.push('ao menos um número');
  return problems;
}

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function randomSalt(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  return toHex(await globalThis.crypto.subtle.digest('SHA-256', data));
}

export type AuthResult<T> = { ok: true; value: T } | { ok: false; error: string };

export async function registerUser(
  users: StoredUser[],
  input: { name: string; email: string; password: string },
  now: Date = new Date(),
): Promise<AuthResult<StoredUser>> {
  const email = input.email.trim().toLowerCase();
  if (input.name.trim().length < 2) return { ok: false, error: 'Informe seu nome.' };
  if (!isValidEmail(email)) return { ok: false, error: 'E-mail inválido.' };
  const problems = passwordProblems(input.password);
  if (problems.length) return { ok: false, error: `A senha precisa de: ${problems.join(', ')}.` };
  if (users.some((u) => u.email === email)) return { ok: false, error: 'Já existe uma conta com este e-mail.' };
  const salt = randomSalt();
  return {
    ok: true,
    value: {
      id: generateId('user', now),
      name: input.name.trim(),
      email,
      salt,
      passwordHash: await hashPassword(input.password, salt),
      createdAt: now.toISOString(),
    },
  };
}

const GENERIC_ERROR = 'E-mail ou senha incorretos.';

export async function authenticate(
  users: StoredUser[],
  email: string,
  password: string,
  now: Date = new Date(),
): Promise<AuthResult<Session>> {
  const user = users.find((u) => u.email === email.trim().toLowerCase());
  // Mensagem genérica: não revela se o e-mail existe (OWASP ASVS 2.2).
  if (!user) return { ok: false, error: GENERIC_ERROR };
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) return { ok: false, error: GENERIC_ERROR };
  return { ok: true, value: { userId: user.id, name: user.name, email: user.email, isDemo: false, startedAt: now.toISOString() } };
}

export function demoSession(now: Date = new Date()): Session {
  return { userId: DEMO_USER.id, name: DEMO_USER.name, email: DEMO_USER.email, isDemo: true, startedAt: now.toISOString() };
}
