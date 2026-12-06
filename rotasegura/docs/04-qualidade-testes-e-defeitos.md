# 04 · Qualidade, Testes e Registro de Defeitos

> Critério 5 da rubrica CEUB — \\\*Qualidade e testes (10% / 4 pts)\\\*: suíte passando no pipeline, cobertura medida e defeitos registrados como issues.

## 1\. Estratégia de testes

Pirâmide de testes (Cohn, 2009) com base larga em **unitários** do domínio puro e topo em **integração de UI** com Testing Library (testes pelo que o usuário vê — *roles* acessíveis, não detalhes de implementação).

|Nível|Ferramenta|Escopo|Arquivos|
|-|-|-|-|
|Unitário|Vitest|Geometria, grafo, motor de rotas, ocorrências, autenticação, persistência, reducer|`tests/unit/\\\*.test.ts` (7 arquivos)|
|Integração de serviços|Vitest|Seed → nova ocorrência → recálculo de rota → encerramento; desempenho|`tests/integration/routing.integration.test.ts`|
|Integração de UI (fluxos)|Vitest + Testing Library + user-event + jsdom|Login/cadastro/sessão, mapa/rotas/evitar área, central/registro/S.O.S/detalhes|`tests/integration/\\\*.flow.test.tsx`|
|Estático|TypeScript strict + ESLint|Tipos, hooks, imports|`npm run typecheck`, `npm run lint`|
|Manual exploratório|Navegador (Chrome/Firefox, 360×800)|Leaflet real, tiles, *fallback* offline, responsividade|Roteiro na §4|

**Técnicas de projeto de casos de teste** (Sommerville, cap. 8; Pressman \& Maxim, cap. 19–20): partição de equivalência e valor-limite (título 4/5/80/81 caracteres, descrição 9/10/500/501), tabela de transição de estados (RN-04), testes de propriedade (score sempre em 0–100, condições em 0–1), testes metamórficos (encerrar a ocorrência restaura a rota original).

## 2\. Como executar

```bash
npm ci                 # instala exatamente as versões do lockfile
npm test               # 124 testes (unitários + integração)
npm run test:coverage  # idem + relatório em coverage/ (HTML em coverage/index.html)
npm run ci             # lint + testes com cobertura + build (igual ao GitHub Actions)
```

## 3\. Resultados (execução de 2026-12-02)

```
Test Files  11 passed (11)
     Tests  124 passed (124)
```

|Métrica (v8)|Resultado|Limite no CI|
|-|-|-|
|Linhas|**≈ 97%**|85%|
|Statements|**≈ 96%**|85%|
|Funções|**≈ 93%**|85%|
|Branches|**≈ 95%**|80%|

`src/services/` (domínio) tem **100% das linhas** cobertas. O `MapView.tsx` (Leaflet) é excluído da medição por não rodar no jsdom e é coberto pelo roteiro manual.

### Pipeline (GitHub Actions — `.github/workflows/ci.yml`)

`push`/`pull\\\_request` → `npm ci` → **lint** → **typecheck** → **testes + cobertura** (falha abaixo dos limites) → resumo de cobertura no job → artefato `coverage-report` → **build** → artefato `dist`. Tag `v\\\*.\\\*.\\\*` dispara `release.yml`, que repete o pipeline e publica a **GitHub Release** com o build zipado.

### Matriz requisito × teste

|Requisito|Testes que o verificam|
|-|-|
|RF-01|`authService.test.ts` (8), `auth.flow.test.tsx` (6)|
|RF-02, RF-03|`navigation.flow.test.tsx` — camadas, busca, toque no mapa|
|RF-04|`routeEngine.test.ts` (fórmula, Dijkstra, desvio, dedupe, recomendada), `routing.integration.test.ts`|
|RF-05|`incidentService.test.ts` (validação/criação), `emergency.flow.test.tsx` (formulário)|
|RF-06, RF-07|`incidentService.test.ts` (filtros/ordenação/formatos), `emergency.flow.test.tsx`|
|RF-08|`incidentService.test.ts` (máquina de estados), `appReducer.test.ts`, `emergency.flow.test.tsx`|
|RF-09|`emergency.flow.test.tsx` (confirmação + `tel:190`)|
|RF-10|`routeEngine.test.ts` (avoidZone), `navigation.flow.test.tsx`|
|RF-11|`routeEngine.test.ts` (sensibilidade), `navigation.flow.test.tsx` (slider, modo)|
|RF-12, RF-13|`emergency.flow.test.tsx` (acompanhar, compartilhar)|
|RF-14, RF-15|`storage.test.ts`, `navigation.flow.test.tsx` (restaurar)|
|RNF-02|`routing.integration.test.ts` (desempenho)|
|RNF-03|`authService.test.ts` (hash/salt, mensagem genérica)|
|RNF-05|`storage.test.ts` (corrompido/indisponível)|
|RNF-09|`auth.flow.test.tsx` (aviso de simulação)|

## 4\. Roteiro de teste manual (Leaflet e responsividade)

|#|Passo|Resultado esperado|Status|
|-|-|-|-|
|M1|`npm run dev`, abrir em 360×800 (DevTools)|Login fiel à tela 1|✅|
|M2|“Acesso de demonstração”|Mapa escuro centrado na área; chips de alerta; círculos de risco|✅|
|M3|Buscar “Campus”|Rota azul + alternativas tracejadas; mapa enquadra a rota|✅|
|M4|Tocar em um chip de alerta|Abre detalhes da ocorrência|✅|
|M5|DevTools → *Offline* e recarregar a página já em cache / bloquear `\\\*.cartocdn.com`|Aviso “Mapa base offline”; malha tática em CSS; rotas continuam|✅|
|M6|Botão camadas|Zonas somem/voltam|✅|

## 5\. Registro de defeitos

O registro completo, no formato espelhável em **GitHub Issues** (labels `bug`, `severity:\\\*`, `status:\\\*`), está em [**defects-and-issues.md**](defects-and-issues.md). Resumo:

|ID|Título|Severidade|Status|
|-|-|-|-|
|DEF-001|Aviso de *fast refresh* por exportar constante junto de componentes (`ui.tsx`)|Baixa|Corrigido|
|DEF-002|Teste de compartilhar quebrava ao sobrescrever `navigator.clipboard`|Média|Corrigido|
|DEF-003|Teste de “ocorrência inexistente” não exercitava o caminho de erro|Média|Corrigido|
|DEF-004|ETA a pé irreal (\~3 h) como padrão na escala do cenário|Média|Corrigido|
|DEF-005|Rotas idênticas apareciam duplicadas quando perfis coincidiam|Média|Corrigido|
|DEF-006|Rotas não seguem a malha viária real|Média|Aberto (limitação — *Won't*)|
|DEF-007|Sessão local sem expiração|Baixa|Aberto (backlog)|
|DEF-008|Hash de senha SHA-256 não é KDF lento|Baixa|Aberto (débito técnico)|

Indicadores: **8 defeitos registrados, 5 corrigidos (62,5%)**, 0 críticos abertos, tempo médio de correção ≈ 0,6 dia.

## 6\. Definição de Pronto (DoD)

Uma história só vai para **Concluído** no Kanban quando: (1) critérios de aceitação em Gherkin atendidos; (2) testes automatizados cobrindo o caminho feliz e ao menos um caminho de erro; (3) `npm run ci` verde local e no GitHub Actions; (4) PR revisado e *merge* em `develop`; (5) documentação/ADR atualizada quando houver decisão; (6) cartão movido no Kanban com link do PR.

