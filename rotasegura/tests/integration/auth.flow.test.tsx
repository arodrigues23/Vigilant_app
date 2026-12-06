import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from './renderApp';

vi.mock('../../src/components/MapView', () => import('./MapViewMock'));

describe('Fluxo de acesso (tela Login)', () => {
  it('exibe aviso de simulação acadêmica e canais oficiais', () => {
    renderApp();
    expect(screen.getByRole('heading', { name: 'Acesso Seguro' })).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/simulados para fins acadêmicos.*190/);
  });

  it('valida e-mail antes de autenticar', async () => {
    const { user } = renderApp();
    await user.type(screen.getByPlaceholderText('voce@exemplo.com'), 'invalido');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Informe um e-mail válido.');
  });

  it('credenciais desconhecidas exibem mensagem genérica', async () => {
    const { user } = renderApp();
    await user.type(screen.getByPlaceholderText('voce@exemplo.com'), 'x@y.com');
    await user.type(screen.getByPlaceholderText('••••••••••'), 'Senha1234');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos.');
  });

  it('cria conta, entra no mapa, sai e entra novamente com a senha', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Criar Conta' }));
    await user.type(screen.getByPlaceholderText('Seu nome'), 'Ana');
    await user.type(screen.getByPlaceholderText('voce@exemplo.com'), 'ana@exemplo.com');
    await user.type(screen.getByPlaceholderText('••••••••••'), 'Segura2026');
    await user.click(screen.getByRole('button', { name: 'Criar e entrar' }));
    expect(await screen.findByTestId('map')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Perfil/ }));
    expect(screen.getByText('ana@exemplo.com')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sair' }));

    await user.type(screen.getByPlaceholderText('voce@exemplo.com'), 'ana@exemplo.com');
    await user.type(screen.getByPlaceholderText('••••••••••'), 'Segura2026');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByTestId('map')).toBeInTheDocument();
  });

  it('mostrar/ocultar senha alterna o tipo do campo', async () => {
    const { user } = renderApp();
    const pwd = screen.getByPlaceholderText('••••••••••');
    expect(pwd).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(pwd).toHaveAttribute('type', 'text');
  });

  it('sessão persiste após recarregar (localStorage)', async () => {
    const first = renderApp();
    await first.user.click(screen.getByRole('button', { name: /Acesso de demonstração/ }));
    expect(await screen.findByTestId('map')).toBeInTheDocument();
    first.unmount();
    renderApp();
    expect(await screen.findByTestId('map')).toBeInTheDocument();
  });
});
