# 05 · Sustentação, Handover, Aceite, Lições Aprendidas e Fichas

> Critério 7 da rubrica CEUB — \\\*Sustentação e encerramento (5% / 2 pts)\\\*: release rastreável, README, ADRs, roteiro de retomada, aceite e lições aprendidas (Fichas 4, 8 e 10).

## 1\. Release rastreável

|Item|Onde|
|-|-|
|Versão|`v1.0.0` (SemVer) — `package.json`|
|Notas de versão|[CHANGELOG.md](../CHANGELOG.md) (formato *Keep a Changelog*)|
|Publicação|Tag anotada `v1.0.0` → workflow `release.yml` → GitHub Release com `rotasegura-v1.0.0.zip` ([git-workflow.md §5](git-workflow.md))|
|Rastreio|Release → merge `develop → main` → merges dos branches → commits semânticos → histórias (Kanban) → requisitos (docs/02)|
|Build verificado|`npm run ci` (lint + tipos + 124 testes + cobertura + build)|

## 2\. Documentação para outra pessoa assumir

* **README** — visão, como rodar, testes, estrutura: [README.md](../README.md)
* **ADRs** — [docs/adr/](adr/) (ADR-001 stack, ADR-002 algoritmo, ADR-003 dados/simulação)
* **Roteiro de retomada** — [handover-runbook.md](handover-runbook.md) (30 min para ficar produtivo)
* **Débitos técnicos** — DEF-006..008 em [defects-and-issues.md](defects-and-issues.md)

## 3\. Termo de aceite (Ficha 4)

|#|Critério de aceite do projeto|Evidência|Situação|
|-|-|-|-|
|1|As 4 telas da referência visual funcionam e navegam entre si|`npm run dev`; docs/03 §4|✅|
|2|Rotas evitam zonas de risco e consideram pessoas e trânsito, com score explicável|`routeEngine.test.ts`, `routing.integration.test.ts`|✅|
|3|Ocorrências podem ser registradas, filtradas, detalhadas e encerradas|`emergency.flow.test.tsx`|✅|
|4|S.O.S direciona a 190/192/193 e há aviso de simulação|`emergency.flow`, `auth.flow`|✅|
|5|Ambiente reproduzível por terceiros|README + CI em máquina limpa|✅|
|6|Testes automatizados no pipeline com cobertura ≥ 85%|`ci.yml`; ≈ 97%|✅|
|7|Plano A01–A12, Kanban e indicadores|`docs/management/`|✅|
|8|Release publicada|Tag `v1.0.0` no GitHub|⏳ após o push|

**Teste de aceite com usuário-piloto** (roteiro): (1) entrar em modo demo; (2) traçar rota até “Campus Universitário” e explicar por que a recomendada foi escolhida; (3) registrar uma ocorrência crítica sobre a rota e verificar o recálculo; (4) encerrar a ocorrência e verificar que a rota volta; (5) acionar S.O.S e conferir os canais oficiais.

Declaramos que o produto atende aos critérios acima para fins do Projeto Integrador.

|Papel|Nome|Assinatura|Data|
|-|-|-|-|
|Responsável pelo projeto|Arthur||***/***/2026|
|Usuário-piloto|||***/***/2026|
|Cliente acadêmico|Prof. Uender Amaral||***/***/2026|

## 4\. Lições aprendidas (resumo — Ficha 10 completa em [fichas-dinamicas.md](fichas-dinamicas.md))

|Categoria|O que funcionou|O que melhorar|Ação para o próximo projeto|
|-|-|-|-|
|Requisitos|Gherkin virou teste quase literal (US-04 → `routeEngine.test`)|Estimar *Must* ≤ 60% do esforço|Fatiar histórias grandes (US-04 tinha 8 pts)|
|Arquitetura|Domínio puro deu 100% de cobertura em `services/` com testes rápidos|Leaflet difícil de testar no jsdom|Planejar E2E (Playwright) desde o início|
|Algoritmo|Perfis com pesos explicáveis facilitam a defesa|Grafo simulado não segue ruas|Prototipar cedo a integração com OSM|
|Gestão|Kanban com WIP 2 evitou abrir muitas frentes|CPI 0,92: motor de rotas subestimado|Usar *planning poker* com referência histórica|
|Qualidade|CI com limite de cobertura impediu regressões|DEF-003: teste que passava sem verificar nada|Revisar asserções, não só cobertura|
|Ética|Dados fictícios evitaram estigmatização|—|Manter avaliação de impacto (LGPD) em projetos com dados sensíveis|

## 5\. Fichas do Caderno de Dinâmicas (1 a 10)

Rascunhos preenchidos e templates: [**fichas-dinamicas.md**](fichas-dinamicas.md).

