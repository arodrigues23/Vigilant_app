# Registro de Defeitos e Issues

> Pronto para espelhar em \\\*\\\*GitHub Issues\\\*\\\* (use o template `.github/ISSUE\\\_TEMPLATE/bug\\\_report.md`). Cada linha vira uma issue com labels `bug`, `severity:<nível>` e `status:<estado>`; o commit de correção referencia a issue (`fix: ... (closes #N)`).
> Legenda de origem: \\\*\\\*\\\[Real]\\\*\\\* encontrado durante o desenvolvimento deste repositório · \\\*\\\*\\\[Revisão]\\\*\\\* encontrado em revisão de projeto/código.

## Resumo

|ID|Origem|Título|Sev.|Status|Iteração|Correção (onde)|
|-|-|-|-|-|-|-|
|DEF-001|Real|Aviso `react-refresh/only-export-components` em `ui.tsx`|Baixa|Corrigido|2|`src/components/theme.ts` (PR feat/telas-login-mapa)|
|DEF-002|Real|`TypeError: Cannot set property clipboard of #<Navigator>` no teste de compartilhar|Média|Corrigido|2|`tests/integration/emergency.flow.test.tsx` (PR test/integracao)|
|DEF-003|Real|Teste de ocorrência inexistente não validava a mensagem de erro|Média|Corrigido|2|`tests/integration/emergency.flow.test.tsx` (PR test/integracao)|
|DEF-004|Real|ETA a pé de \~3 h como padrão (escala \~10 km do cenário)|Média|Corrigido|2|`src/data/seed.ts` + `MapScreen.tsx` (PR feat/motor-rotas)|
|DEF-005|Revisão|Rotas duplicadas quando dois perfis geram o mesmo caminho|Média|Corrigido|2|`src/services/routeEngine.ts` (PR feat/motor-rotas)|
|DEF-006|Revisão|Rotas sobre grafo simulado não seguem ruas reais|Média|Aberto|—|Roadmap (OSRM) — ADR-002|
|DEF-007|Revisão|Sessão no localStorage sem expiração|Baixa|Aberto|—|Backlog|
|DEF-008|Revisão|SHA-256 + salt não é KDF lento (bcrypt/Argon2)|Baixa|Aberto|—|Débito técnico — ADR-003|

## Detalhamento

### DEF-001 — Aviso de fast refresh em `ui.tsx`

* **Passos:** `npm run lint`.
* **Obtido:** `warning Fast refresh only works when a file only exports components` (linha 7, `SEVERITY\\\_COLOR`).
* **Causa raiz:** constante exportada no mesmo módulo de componentes React; o HMR do Vite não consegue preservar estado.
* **Correção:** constante movida para `src/components/theme.ts`; imports atualizados em 4 arquivos.
* **Prevenção:** regra mantida como `warn` no ESLint e revisada no PR.

### DEF-002 — Teste de compartilhar quebrando

* **Obtido:** `TypeError: Cannot set property clipboard of #<Navigator> which has only a getter` em `emergency.flow.test.tsx`.
* **Causa raiz:** o teste tentava substituir `navigator.clipboard` via `Object.assign`, mas a propriedade é *getter*; o `userEvent.setup()` já instala um clipboard simulado.
* **Correção:** remoção da substituição; teste passa a usar o clipboard do user-event.
* **Lição:** conhecer as garantias da ferramenta de teste antes de criar *mocks* manuais.

### DEF-003 — Teste fraco para ocorrência inexistente

* **Obtido:** teste passava sem chegar ao ramo “Ocorrência não encontrada.” (falso positivo).
* **Causa raiz:** o teste limpava o `localStorage`, mas o estado em memória continuava com a ocorrência.
* **Correção:** renderização direta de `IncidentDetailScreen` com `id="nao-existe"` e asserção sobre a mensagem e o botão de voltar.
* **Lição:** cobertura sem asserção não é verificação (Beck, 2010).

### DEF-004 — ETA a pé irreal

* **Obtido:** ao executar o protótipo, destinos mostravam 150–200 min a pé.
* **Causa raiz:** o cenário cobre \~10 km × 8 km; 4,8 km/h é correto, mas o padrão “a pé” não condiz com a escala.
* **Correção:** modo padrão **carro** (`DEFAULT\\\_PREFERENCES.mode = 'drive'`) e alternância A pé/Carro no painel de rotas; ETA a pé continua disponível e testado.

### DEF-005 — Rotas duplicadas

* **Obtido:** com poucos riscos no caminho, “Mais segura” e “Menor fluxo de pessoas” apareciam como dois cards idênticos.
* **Causa raiz:** cada perfil gerava um candidato independente.
* **Correção:** chave pelo caminho (`nodeIds.join('>')`); perfis coincidentes acumulam no mesmo card (“Mais segura · Menor fluxo de pessoas”). Teste: *“rotas idênticas são deduplicadas acumulando perfis”*.

### DEF-006 — Grafo simulado (limitação conhecida)

* **Impacto:** a linha da rota cruza quarteirões do mapa base.
* **Decisão:** aceito no MVP por explicabilidade e determinismo (ADR-002); aviso de simulação exibido.
* **Plano:** gerar grafo a partir de extração OSM (OSRM/GraphHopper) mantendo `edgeCost`.

### DEF-007 — Sessão sem expiração

* **Plano:** adicionar `expiresAt` à `Session` (ex.: 12 h) e verificar no `loadState`.

### DEF-008 — Hash de senha

* **Plano:** com backend, migrar para Argon2id no servidor; no cliente, PBKDF2 (Web Crypto) com ≥ 600 000 iterações como passo intermediário.

## Indicadores de qualidade

|Indicador|Valor|Meta|
|-|-|-|
|Defeitos registrados|8|—|
|Taxa de correção|62,5% (5/8)|≥ 60%|
|Defeitos críticos/altos abertos|0|0|
|Defeitos escapados para a release|0 conhecidos|0|
|Testes automatizados|124|≥ 80|
|Cobertura de linhas|≈ 97%|≥ 85%|



