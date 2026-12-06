import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from './renderApp';

vi.mock('../../src/components/MapView', () => import('./MapViewMock'));

async function loginDemo() {
  const ctx = renderApp();
  await ctx.user.click(screen.getByRole('button', { name: /Acesso de demonstração/ }));
  await screen.findByTestId('map');
  return ctx;
}

describe('Mapa e navegação segura', () => {
  it('mostra zonas, ocorrências abertas e feed ao vivo', async () => {
    await loginDemo();
    expect(Number(screen.getByTestId('map-zones').textContent)).toBeGreaterThan(7);
    expect(Number(screen.getByTestId('map-incidents').textContent)).toBe(6);
    expect(within(screen.getByRole('list', { name: 'Feeds ao vivo' })).getAllByRole('button')).toHaveLength(6);
  });

  it('buscar destino calcula rotas alternativas com pontuação e recomendação', async () => {
    const { user } = await loginDemo();
    await user.type(screen.getByRole('textbox', { name: 'Para onde?' }), 'campus');
    await user.click(screen.getByRole('option', { name: /Campus Universitário/ }));
    const list = screen.getByRole('list', { name: 'Rotas candidatas' });
    const items = within(list).getAllByRole('button');
    expect(items.length).toBeGreaterThanOrEqual(2);
    expect(within(list).getByText('RECOMENDADA')).toBeInTheDocument();
    expect(within(list).getAllByLabelText(/Pontuação de segurança \d+ de 100/).length).toBe(items.length);
    expect(screen.getByTestId('map-routes').textContent).toBe(String(items.length));
  });

  it('busca sem resultado orienta o usuário a tocar no mapa', async () => {
    const { user } = await loginDemo();
    await user.type(screen.getByRole('textbox', { name: 'Para onde?' }), 'zzzz');
    expect(screen.getByText(/Nenhum destino encontrado/)).toBeInTheDocument();
  });

  it('tocar no mapa define destino; limpar remove as rotas', async () => {
    const { user } = await loginDemo();
    await user.click(screen.getByRole('button', { name: 'clicar-no-mapa' }));
    expect(screen.getByText(/Rotas para Ponto marcado no mapa/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Carro' }));
    await user.click(screen.getByRole('button', { name: 'A pé' }));
    expect(screen.getByRole('button', { name: 'A pé' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Limpar destino' }));
    expect(screen.getByTestId('map-routes').textContent).toBe('0');
  });

  it('alternar camadas e centralizar não quebram a tela', async () => {
    const { user } = await loginDemo();
    const layers = screen.getByRole('button', { name: 'Ocultar zonas de risco' });
    await user.click(layers);
    expect(screen.getByRole('button', { name: 'Mostrar zonas de risco' })).toHaveAttribute('aria-pressed', 'false');
    await user.click(screen.getByRole('button', { name: 'Centralizar na minha posição' }));
  });

  it('marcador no mapa abre os detalhes da ocorrência e "Rota evitando área" cria zona de desvio', async () => {
    const { user } = await loginDemo();
    await user.click(screen.getByRole('button', { name: 'marcador-inc-001' }));
    expect(screen.getByRole('heading', { name: 'Vazamento químico relatado' })).toBeInTheDocument();
    expect(screen.getByText('Linha do tempo')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /ROTA EVITANDO ÁREA/ }));
    expect(await screen.findByTestId('map')).toBeInTheDocument();
    expect(screen.getByTestId('map-avoid').textContent).toBe('1');
    expect(screen.getByText(/Evitando área: Vazamento químico relatado/)).toBeInTheDocument();
  });

  it('Alertas lista zonas de risco e ocorrências acompanhadas; Perfil ajusta preferências', async () => {
    const { user } = await loginDemo();
    await user.click(screen.getByRole('button', { name: /Alertas/ }));
    expect(screen.getByText(/Você ainda não acompanha/)).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Zonas de risco' })).getAllByRole('button').length).toBeGreaterThan(7);
    await user.click(screen.getAllByRole('button', { name: /Setor 7-B/ })[0]!);
    expect(await screen.findByTestId('map')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Perfil/ }));
    const slider = screen.getByRole('slider', { name: 'Evitar fluxo de pessoas' });
    expect(slider).toHaveValue('50');
  });

  it('restaurar dados padrão pede confirmação e recria o cenário', async () => {
    const { user } = await loginDemo();
    await user.click(screen.getByRole('button', { name: /Perfil/ }));
    await user.click(screen.getByRole('button', { name: 'Restaurar dados padrão' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    await user.click(screen.getByRole('button', { name: 'Restaurar dados padrão' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Dados de demonstração restaurados.');
  });
});
