# 01 · Jornada Evidenciada e Rastreabilidade

> Critério 1 da rubrica CEUB — \\\*Jornada evidenciada (15% / 6 pts)\\\*: cada etapa tem um artefato verificável ligado à etapa seguinte (Fichas 1 e 3).

## 1\. Visão geral da jornada

```mermaid
flowchart LR
  U1\\\[U1 · Problema e visão] --> U2\\\[U2 · Processo BPMN] --> U3\\\[U3 · Requisitos e MoSCoW] --> U4\\\[U4 · Projeto: arquitetura, dados, UML, protótipo]
  U4 --> U5\\\[U5 · Ambiente, implementação e versionamento] --> U6\\\[U6 · Qualidade e testes] --> U7\\\[U7 · Entrega, sustentação e gestão]
  U7 --> DF\\\[Defesa final]
  G\\\[Gestão contínua: TAP, EAP, cronograma, RACI, riscos, Kanban, valor agregado] -.-> U1 \\\& U3 \\\& U5 \\\& U7
```

*Mapeamento U1–U7 conforme as unidades trabalhadas na disciplina; se o plano de ensino nomear as unidades de outra forma, mantenha a ordem e ajuste apenas os títulos.*

## 2\. Etapas U1 a U7 — artefato verificável e ligação com a etapa seguinte

|Etapa|Iteração|Pergunta respondida|Artefato verificável (link)|Ferramenta|Alimenta a etapa seguinte com…|
|-|-|-|-|-|-|
|**U1 · Problema e visão**|1|Que dor existe e para quem?|TAP (A01), partes interessadas (A02), problema e AS-IS — [docs/02 §1 e §2.3](02-processo-bpmn-e-requisitos.md)|Miro (canvas) → Markdown|Atores e objetivos que viram **raias e eventos** do BPMN|
|**U2 · Processo de negócio**|1|Como o trabalho acontece ponta a ponta?|[BPMN 2.0 XML](bpmn/processo-ocorrencia-rota-segura.bpmn) + Mermaid + tabela T1–T10, RN-01..06|Bizagi / bpmn.io|Cada **tarefa** BPMN origina requisitos (T1→RF-05, T9→RF-04 …)|
|**U3 · Requisitos**|1|O que o sistema deve fazer e com que prioridade?|RF-01..15, RNF-01..09, US-01..14 com Gherkin, backlog **MoSCoW** — [docs/02 §4–7](02-processo-bpmn-e-requisitos.md)|Miro (mapa) · Trello/GitHub Projects|Requisitos que restringem a **arquitetura** (RNF) e definem **classes/casos de uso**|
|**U4 · Projeto do sistema**|1|Como será construído?|Arquitetura em camadas, ER + SQL, UML (casos de uso, classes, sequência, estados, implantação), protótipo — [docs/03](03-projeto-arquitetura-uml-dados.md), [ADRs](adr/)|Mermaid / Miro|Estrutura de pastas `src/` e contratos (`types/index.ts`) que guiam o **código**|
|**U5 · Implementação e versionamento**|2|O sistema funciona e é reproduzível?|MVP em `src/`, `.env.example`, `.nvmrc`, histórico Git semântico com branches/PRs — [git-workflow.md](git-workflow.md), `scripts/git-history.sh`|VS Code, Git, GitHub|Código testável (domínio puro) que permite **testes automatizados**|
|**U6 · Qualidade e testes**|2|Funciona como especificado?|124 testes, cobertura ≈ 97%, CI, matriz requisito×teste, defeitos DEF-001..008 — [docs/04](04-qualidade-testes-e-defeitos.md), [defeitos](defects-and-issues.md), `.github/workflows/ci.yml`|Vitest, GitHub Actions, Issues|Build verde e defeitos tratados liberam a **release**|
|**U7 · Entrega e sustentação**|3|Outra pessoa consegue assumir?|Release v1.0.0 + CHANGELOG, README, ADRs, [roteiro de retomada](handover-runbook.md), aceite e lições — [docs/05](05-sustentacao-handover-e-fichas.md), [fichas](fichas-dinamicas.md)|GitHub Release|Evidências e justificativas para a **defesa** — [docs/06](06-guia-defesa-e-referencias.md)|
|**Gestão (transversal)**|1–3|Está sob controle?|[Plano A01–A12](management/plano-simplificado-A01-A12.md) (+ CSV/XLSX), [Kanban](management/kanban.md), SPI/CPI, burndown|Planilha, GitHub Projects|Prioridade e ritmo de todas as etapas|

## 3\. Linha do tempo (Ficha 1)

|Data|Iteração|Marco / evento|Evidência|
|-|-|-|-|
|13/10/2026|1|Início: escolha da **Opção B** (projeto pessoal) e do problema “rotas seguras”|TAP (A01)|
|15/10|1|Visão, personas e AS-IS consolidados|docs/02 §1, §2.3|
|20/10|1|Processo TO-BE modelado em BPMN (3 raias, 2 gateways exclusivos, 1 paralelo, timer)|`docs/bpmn/\\\*.bpmn`|
|21/10|1|Plano de gestão: EAP, cronograma, caminho crítico, RACI, riscos|`docs/management/`|
|26/10|1|14 histórias com Gherkin; backlog MoSCoW (52 pts)|docs/02 §5–6|
|30/10|1|**M1 — fim da Iteração 1**: arquitetura, ER/SQL, UML, protótipo; ADR-001/002/003|docs/03, docs/adr|
|04/11|2|Repositório, lint, testes e CI configurados (`chore/setup`)|`.github/workflows/ci.yml`|
|11/11|2|Motor de rotas (Dijkstra multiperfil + safetyScore) com testes; telas Login e Mapa|`routeEngine.ts`, `feat/motor-rotas`|
|16/11|2|Integração mapa + rotas + ocorrências; central, detalhes, S.O.S|`feat/central-ocorrencias`|
|23/11|2|**M2 — fim da Iteração 2**: 124 testes, cobertura ≈ 97%, DEF-001..005 corrigidos|docs/04, defects-and-issues.md|
|26/11|3|ADRs revisados, roteiro de retomada, fichas e guia de defesa|docs/05, docs/06|
|02/12|3|Status: SPI 0,94 / CPI 0,92; preparação da release v1.0.0|plano A11|
|a definir|3|**M3 — publicação da tag `v1.0.0` e GitHub Release**|GitHub Releases|
|dez/2026 (data do professor)|Defesa|**M4 — Defesa final** (15–20 min + arguição individual)|Fichas 5 e 6|

```mermaid
timeline
  title Jornada RotaSegura — Ciclo 2 / 2026
  Iteração 1 (13/10–30/10) : Problema e visão : BPMN : Requisitos + MoSCoW : Arquitetura, UML, dados, protótipo : TAP, EAP, cronograma, riscos
  Iteração 2 (03/11–23/11) : Ambiente + CI : Motor de rotas seguras : 4 telas + Alertas/Perfil : 124 testes, cobertura 97% : Defeitos registrados
  Iteração 3 (24/11–03/12) : README, ADRs, handover : Indicadores e aceite : Release v1.0.0
  Defesa final (dez/2026) : Retrospectiva : Justificativas com autor e obra
```

## 4\. Matriz de rastreabilidade (Ficha 3)

Leitura da esquerda para a direita: **Problema → Processo BPMN → Requisito/MoSCoW → Projeto (arquitetura/UML/dados) → Código → Testes → Release/Sustentação**.

|Necessidade (problema)|BPMN|Requisito|MoSCoW|História|Projeto (UML/dados/ADR)|Código|Testes|Release / Sustentação|
|-|-|-|-|-|-|-|-|-|
|Saber onde está o perigo|T5|RF-02|Must|US-02|Classe `RiskZone`; implantação (tiles) · ADR-001|`MapView.tsx`, `MapScreen.tsx`, `incidentsToZones`|`navigation.flow` (camadas), `routeEngine` (zonas derivadas)|v1.0.0 · runbook §5 (offline)|
|Escolher destino|T8|RF-03|Must|US-03|Seq. UC03|`MapScreen.tsx` (busca, toque no mapa)|`navigation.flow` (busca, vazio, toque)|v1.0.0|
|**Evitar zonas de risco**|T9|RF-04|Must|US-04|ADR-002; classes `RouteEngine`, `RouteCandidate`; Seq. UC03|`routeEngine.ts` (`computeRoutes`, `findPath`, `computeSafetyScore`)|`routeEngine.test` (desvio, score), `routing.integration`|v1.0.0 · runbook §6 (ajuste de pesos)|
|**Evitar fluxo de pessoas**|T8, T9|RF-04, RF-11|Must/Should|US-04, US-11|ADR-002 (perfil lowCrowd, sensibilidade)|`PROFILE\\\_WEIGHTS.lowCrowd`, `edgeConditions`|`routeEngine.test` (aglomeração, preferência)|v1.0.0|
|**Evitar trânsito**|T8, T9|RF-04, RF-11|Must/Should|US-04, US-11|ADR-002 (perfil avoidTraffic)|`PROFILE\\\_WEIGHTS.avoidTraffic`, ETA por modo|`routeEngine.test` (congestionamento, ETA)|v1.0.0|
|Relatar ocorrência|T1, T2, T3|RF-05|Must|US-05|Seq. UC04; ER `INCIDENT`; RN-01..03|`incidentService.ts`, `ReportIncidentModal.tsx`|`incidentService.test` (validação), `emergency.flow` (formulário)|v1.0.0|
|Acompanhar situação|T5, T6|RF-06, RF-07, RF-12|Must/Could|US-06, US-07, US-12|ER `INCIDENT\\\_LOG`; classes|`EmergencyScreen`, `IncidentDetailScreen`, `AlertsScreen`|`emergency.flow`, `incidentService.test` (filtros)|v1.0.0|
|Encerrar e não deixar zona “eterna”|G3, E2, T7|RF-08|Should|US-08|Diagrama de estados; RN-04|`transitionStatus`, `ALLOWED\\\_TRANSITIONS`|`incidentService.test` (estados), `routing.integration` (rota restaurada)|v1.0.0|
|Pedir ajuda real|— (fora do processo)|RF-09, RNF-09|Must|US-09|ADR-003 (ética)|`SosModal.tsx` (`tel:190/192/193`)|`emergency.flow` (S.O.S)|Aviso permanente|
|Evitar área específica|T8–T9 (extensão)|RF-10|Should|US-10|Caso de uso «extend»|`avoidZoneFromIncident`|`routeEngine.test`, `navigation.flow`|v1.0.0|
|Conta e privacidade|—|RF-01, RNF-03, RNF-04|Must|US-01|ADR-003; ER `USER`|`authService.ts`, `LoginScreen.tsx`|`authService.test`, `auth.flow`|DEF-007/008 no backlog|
|Demonstração reprodutível|—|RF-14, RF-15, RNF-05, RNF-08|Must/Should|US-14|ADR-003 (Repository versionado)|`storage.ts`, `data/seed.ts`|`storage.test`, `navigation.flow` (restaurar)|README · runbook §2|

## 5\. Como verificar a rastreabilidade em 2 minutos (para a banca)

1. Abra `docs/02` e escolha **T9** (“Calcular rotas…”) → RF-04 → US-04 (Gherkin “Desvio de zona crítica”).
2. Em `docs/03`, veja a **sequência UC03** e o ADR-002 (fórmula).
3. Em `src/services/routeEngine.ts`, ache `computeRoutes` e `computeSafetyScore` (comentários citam o ADR).
4. Rode `npx vitest run tests/unit/routeEngine.test.ts -t "desvia"` → o cenário do Gherkin passa.
5. No GitHub: a issue de US-04 → PR `feat/motor-rotas` → CI verde → tag `v1.0.0`.

