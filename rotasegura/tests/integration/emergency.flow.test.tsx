import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IncidentDetailScreen } from '../../src/screens/IncidentDetailScreen';
import { AppProvider } from '../../src/state/AppContext';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from './renderApp';

vi.mock('../../src/components/MapView', () => import('./MapViewMock'));

async function openCentral() {
  const ctx = renderApp();
  await ctx.user.click(screen.getByRole('button', { name: /Acesso de demonstração/ }));
  await screen.findByTestId('map');
  await ctx.user.click(screen.getByRole('button', { name: /Ocorrências/ }));
  return ctx;
}

const listItems = () => within(screen.getByRole('list', { name: 'Lista de ocorrências' })).queryAllByRole('button');

describe('Central de emergência e ocorrências', () => {
  it('lista ocorrências e filtra por status', async () => {
    const { user } = await openCentral();
    expect(listItems()).toHaveLength(8);
    await user.click(screen.getByRole('tab', { name: /Encerrado/ }));
    expect(listItems()).toHaveLength(2);
    await user.click(screen.getByRole('tab', { name: /Em andamento/ }));
    expect(listItems()).toHaveLength(2);
    await user.click(screen.getByRole('tab', { name: /Urgente/ }));
    expect(listItems()).toHaveLength(4);
  });

  it('busca textual e estado vazio', async () => {
    const { user } = await openCentral();
    await user.type(screen.getByRole('textbox', { name: 'Buscar ocorrência' }), 'incêndio');
    expect(listItems()).toHaveLength(1);
    await user.type(screen.getByRole('textbox', { name: 'Buscar ocorrência' }), 'xyz');
    expect(screen.getByText('Nenhuma ocorrência para este filtro.')).toBeInTheDocument();
  });

  it('registrar ocorrência valida campos e adiciona ao feed e ao mapa', async () => {
    const { user } = await openCentral();
    await user.click(screen.getByRole('button', { name: 'Registrar ocorrência' }));
    const dialog = screen.getByRole('dialog', { name: 'Registrar ocorrência' });
    await user.click(within(dialog).getByRole('button', { name: 'Enviar ocorrência' }));
    expect(within(dialog).getAllByRole('alert').length).toBeGreaterThanOrEqual(2);

    await user.type(within(dialog).getByPlaceholderText('Ex.: Disparos relatados'), 'Barricada na via principal');
    await user.click(within(dialog).getByRole('button', { name: 'Crítica' }));
    await user.selectOptions(within(dialog).getByRole('combobox', { name: 'Local' }), 'poi-parque');
    await user.type(within(dialog).getByPlaceholderText(/O que está acontecendo/), 'Pneus queimando e homens armados no local.');
    await user.click(within(dialog).getByRole('button', { name: 'Enviar ocorrência' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Ocorrência registrada');
    expect(listItems()).toHaveLength(9);
    expect(listItems()[0]).toHaveTextContent('Barricada na via principal');

    await user.click(screen.getByRole('button', { name: /Mapa/ }));
    expect(screen.getByTestId('map-incidents').textContent).toBe('7');
  });

  it('S.O.S exige confirmação, registra alerta crítico e mostra canais oficiais', async () => {
    const { user } = await openCentral();
    await user.click(screen.getByRole('button', { name: 'Acionar S.O.S' }));
    const dialog = screen.getByRole('dialog', { name: 'Assistência de emergência' });
    expect(within(dialog).getByText('190').closest('a')).toHaveAttribute('href', 'tel:190');
    await user.click(within(dialog).getByRole('button', { name: 'CONFIRMAR S.O.S' }));
    expect(within(dialog).getByText(/Alerta registrado/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Fechar' }));
    expect(listItems()[0]).toHaveTextContent('Pedido de S.O.S do usuário');
  });

  it('detalhe: confirmar, mudar status, encerrar, acompanhar e compartilhar', async () => {
    const { user } = await openCentral();
    await user.click(listItems().find((b) => b.textContent?.includes('Incêndio ativo'))!);
    expect(screen.getByRole('heading', { name: 'Incêndio ativo' })).toBeInTheDocument();
    expect(screen.getByTestId('elapsed').textContent).toMatch(/^\d+m \d{2}s$/);

    await user.click(screen.getByRole('button', { name: /Confirmar relato/ }));
    expect(screen.getByText('Relato confirmado')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Marcar em andamento' }));
    expect(screen.getByTestId('status-badge')).toHaveTextContent('Em andamento');

    await user.click(screen.getByRole('button', { name: /ACOMPANHAR/ }));
    expect(screen.getByRole('button', { name: /ACOMPANHANDO/ })).toHaveAttribute('aria-pressed', 'true');

    // user-event instala um clipboard simulado no navigator.
    await user.click(screen.getByRole('button', { name: 'Compartilhar alerta' }));
    expect(await screen.findByRole('status')).toHaveTextContent(/compartilhar/);

    await user.click(screen.getByRole('button', { name: 'Encerrar ocorrência' }));
    expect(screen.getByTestId('status-badge')).toHaveTextContent('Encerrado');
    expect(screen.queryByRole('region', { name: 'Ações da ocorrência' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Voltar' }));
    await user.click(screen.getByRole('button', { name: /Alertas/ }));
    expect(screen.getByText('Incêndio ativo')).toBeInTheDocument();
  });

  it('ocorrência inexistente mostra mensagem e permite voltar', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <IncidentDetailScreen id="nao-existe" />
      </AppProvider>,
    );
    expect(screen.getByText('Ocorrência não encontrada.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Voltar para ocorrências' }));
  });
});
