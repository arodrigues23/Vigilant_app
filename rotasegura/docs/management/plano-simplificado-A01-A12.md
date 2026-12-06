# Plano Simplificado de Gerenciamento do Projeto Integrador (A01 a A12)

> Critério 6 da rubrica CEUB — \*Gerenciamento do Projeto Integrador (20% / 8 pts)\*.
> Versão planilha (abre no Excel/LibreOffice/Google Sheets, separador `;`, UTF-8): \*\*\[plano-simplificado-A01-A12.csv](plano-simplificado-A01-A12.csv)\*\* e \*\*\[plano-simplificado-A01-A12.xlsx](plano-simplificado-A01-A12.xlsx)\*\*. Quadro: \*\*\[kanban.md](kanban.md)\*\*.
> Data de status: \*\*02/12/2026\*\*. Os valores "realizados" (AC, % concluído, burndown real) são a medição de status nesta data e devem ser atualizados a cada semana com os apontamentos reais.
> \*Os nomes A01–A12 seguem a sequência usual do Kit de Artefatos apresentado em sala; se o kit oficial usar outra ordem, basta renumerar — o conteúdo de cada artefato está completo.\*

## Abordagem de gerenciamento (justificativa)

**Abordagem híbrida:** planejamento **preditivo leve** (TAP, EAP, cronograma com caminho crítico, linha de base de custo em horas) para dialogar com o calendário fixo das iterações e da defesa, combinado a **execução adaptativa com Kanban** (fluxo contínuo, WIP limitado, Definição de Pronto). O PMBOK® 7ª ed. (PMI, 2021) trata a abordagem de desenvolvimento como escolha por contexto: prazo fixo + requisitos que evoluem com feedback ⇒ híbrido. O Kanban (Anderson, 2010) foi escolhido no lugar de sprints Scrum porque o tempo disponível por semana é irregular (outras disciplinas) — limitar WIP é mais efetivo do que comprometer um volume fixo por sprint.

\---

## A01 · Termo de Abertura do Projeto (TAP)

|Campo|Conteúdo|
|-|-|
|Projeto|RotaSegura / VIGILANT-BR — navegação por rotas seguras|
|Disciplina|Engenharia de Software · Ciência da Computação · CEUB · Turma B · 2026/2 · Opção B (projeto pessoal)|
|Gerente / desenvolvedor|Arthur|
|Patrocinador / cliente acadêmico|Prof. Uender Amaral|
|Justificativa|Não há ferramenta simples que converta ocorrências colaborativas (estilo OTT) em **rota recomendada** (estilo Waze) considerando risco, fluxo de pessoas e trânsito|
|Objetivo SMART|Até 03/12/2026, entregar MVP web com 4 telas da referência + motor de rotas com safetyScore, CI verde com cobertura ≥ 85% e release v1.0.0 publicada, evidenciando os 8 critérios da rubrica|
|Escopo (inclui)|App web mobile-first; mapa Leaflet; motor de rotas; ocorrências; S.O.S; persistência local; documentação completa (docs/)|
|Fora do escopo|Backend, push, dados oficiais, malha viária real, câmeras reais (*Won't* — docs/02 §6)|
|Premissas|Ferramentas gratuitas (GitHub, Node, VS Code); \~15 h/semana disponíveis|
|Restrições|Calendário do Ciclo 2 (out–dez/2026); dados 100% simulados; sem segredos no código|
|Marcos|M1 fim It.1 (30/10) · M2 fim It.2 (23/11) · M3 release v1.0.0 (25/11–02/12) · M4 defesa final (dez/2026, data do professor)|
|Orçamento|**162 h** de esforço (BAC); custo financeiro R$ 0|
|Riscos iniciais|Escopo excessivo; tempo; indisponibilidade de mapa na defesa; ética/LGPD (ver A08)|
|Aprovação|Aluno: Arthur ***/***/2026 · Professor: \_\_\_\_\_\_\_\_\_\_\_\_ ***/***/2026|

## A02 · Registro das Partes Interessadas

|Parte interessada|Papel|Interesse|Influência|Estratégia|
|-|-|-|-|-|
|Prof. Uender Amaral|Cliente/avaliador|Alto|Alta|Gerenciar de perto: demo a cada iteração|
|Usuário-piloto (colega)|Representa o usuário final no aceite|Alto|Média|Manter informado; teste de aceite (Ficha 4)|
|Pedestres/motoristas (persona “Camila, 24, volta da faculdade à noite”)|Usuário final|Alto|Baixa|Considerar nas histórias e no protótipo|
|Moderador/operador (persona)|Atualiza status|Médio|Baixa|Modelado na raia BPMN|
|Comunidades das áreas de risco|Afetados indiretamente|Médio|Baixa|**Dados fictícios** para evitar estigmatização (ADR-003)|

## A03 · EAP (Estrutura Analítica do Projeto)

```mermaid
flowchart TD
  P\[RotaSegura — Projeto Integrador] --> I1\[1 Jornada e planejamento]
  P --> I2\[2 Construção e qualidade]
  P --> I3\[3 Entrega e sustentação]
  P --> I4\[4 Defesa final]
  I1 --> A11\[1.1 Problema e visão] \& A12\[1.2 BPMN] \& A13\[1.3 Requisitos e MoSCoW] \& A14\[1.4 Arquitetura, dados, UML] \& A15\[1.5 Protótipo] \& A16\[1.6 Plano de gestão]
  I2 --> A21\[2.1 Ambiente, repo e CI] \& A22\[2.2 Motor de rotas] \& A23\[2.3 Telas Login e Mapa] \& A24\[2.4 Central e Ocorrências] \& A25\[2.5 Integração] \& A26\[2.6 Testes e defeitos]
  I3 --> A31\[3.1 Release e README] \& A32\[3.2 ADRs, handover, lições] \& A33\[3.3 Indicadores e aceite]
  I4 --> A41\[4.1 Preparação e ensaio]
```

**Dicionário resumido da EAP:** cada pacote tem como entregável o artefato listado na Matriz de Rastreabilidade (docs/01 §3) e é considerado pronto pela Definição de Pronto (docs/04 §6).

## A04 · Escopo e critérios de aceitação do projeto

Entregáveis do checklist do PDF da disciplina e onde estão: repositório com `docs/` e README · BPMN (docs/02 + `.bpmn`) · mapa de requisitos e backlog MoSCoW (docs/02 §4–7) · arquitetura, dados, UML e protótipo (docs/03) · testes no pipeline e defeitos (docs/04, `ci.yml`) · plano A01–A12 e Kanban (este arquivo + kanban.md) · release, retomada e lições (docs/05, CHANGELOG) · Fichas 1–10 (docs/fichas-dinamicas.md).

## A05 · Cronograma, A06 · Caminho crítico e A11 · Valor agregado

Calendário: dias úteis, desconsiderando feriados de 12/10, 02/11 e 20/11. Duração total do caminho crítico: **36 dias úteis (13/10 → 03/12/2026)**.

|EAP|Atividade|Início|Fim|Dias úteis|Predec.|Folga|Crítica|Horas (BAC)|%|PV|EV|AC|
|-|-|-|-|-|-|-|-|-|-|-|-|-|
|1.1 (A)|Definir problema, visão e stakeholders|13/10|15/10|3|—|0|**SIM**|9|100%|9|9.0|8|
|1.2 (B)|Modelar processo de negócio (BPMN)|16/10|20/10|3|A|0|**SIM**|9|100%|9|9.0|10|
|1.3 (C)|Elicitar requisitos, histórias e backlog MoSCoW|21/10|26/10|4|B|0|**SIM**|12|100%|12|12.0|13|
|1.4 (D)|Projetar arquitetura, modelo de dados e UML|27/10|30/10|4|C|0|**SIM**|12|100%|12|12.0|12|
|1.5 (E)|Prototipar interface (4 telas VIGILANT)|27/10|29/10|3|C|3|não|9|100%|9|9.0|10|
|1.6 (F)|Elaborar TAP, EAP, cronograma, RACI e riscos|16/10|21/10|4|A|29|não|10|100%|10|10.0|11|
|2.1 (G)|Configurar ambiente, repositório e CI|03/11|04/11|2|D|0|**SIM**|6|100%|6|6.0|7|
|2.2 (H)|Implementar motor de rotas seguras|05/11|11/11|5|G|0|**SIM**|18|100%|18|18.0|22|
|2.3 (I)|Implementar telas Login e Mapa|05/11|11/11|5|E+G|0|**SIM**|15|100%|15|15.0|16|
|2.4 (J)|Implementar central, registro e detalhes de ocorrência|05/11|11/11|5|E+G|3|não|15|100%|15|15.0|15|
|2.5 (K)|Integrar mapa, rotas e ocorrências|12/11|16/11|3|H+I|0|**SIM**|9|100%|9|9.0|10|
|2.6 (L)|Testes automatizados, cobertura e registro de defeitos|17/11|23/11|4|K+J|0|**SIM**|12|100%|12|12.0|14|
|3.1 (M)|Preparar release v1.0.0 e README|24/11|25/11|2|L|1|não|5|80%|5|4.0|4|
|3.2 (N)|Escrever ADRs, roteiro de retomada e lições aprendidas|24/11|26/11|3|L|0|**SIM**|8|100%|8|8.0|8|
|3.3 (O)|Consolidar indicadores, aceite e encerramento|27/11|30/11|2|M+N|0|**SIM**|5|50%|5|2.5|3|
|4.1 (P)|Preparar e ensaiar a defesa individual|01/12|03/12|3|O|0|**SIM**|8|0%|5.3|0.0|0|

**Caminho crítico (folga 0):** `A → B → C → D → G → {H ∥ I} → K → L → N → O → P` (Problema → BPMN → Requisitos → Arquitetura → Ambiente → Motor de rotas ∥ Telas Login/Mapa → Integração → Testes → ADRs/Handover → Encerramento → Defesa). Folgas: E = 3 d, J = 3 d, M = 1 d, F = 29 d (plano de gestão corre em paralelo às análises).

```mermaid
gantt
  title Cronograma RotaSegura (dias úteis)
  dateFormat YYYY-MM-DD
  excludes weekends 2026-10-12 2026-11-02 2026-11-20
  section 1 · Jornada e planejamento
  1.1 Problema e visão         :crit, a, 2026-10-13, 3d
  1.2 BPMN                     :crit, b, after a, 3d
  1.3 Requisitos e MoSCoW      :crit, c, after b, 4d
  1.4 Arquitetura, dados, UML  :crit, d, after c, 4d
  1.5 Protótipo                :e, after c, 3d
  1.6 Plano de gestão          :f, after a, 4d
  section 2 · Construção e qualidade
  2.1 Ambiente e CI            :crit, g, after d, 2d
  2.2 Motor de rotas           :crit, h, after g, 5d
  2.3 Telas Login e Mapa       :crit, i, after g, 5d
  2.4 Central e Ocorrências    :j, after g, 5d
  2.5 Integração               :crit, k, after h, 3d
  2.6 Testes e defeitos        :crit, l, after k, 4d
  section 3 · Entrega e sustentação
  3.1 Release e README         :m, after l, 2d
  3.2 ADRs, handover, lições   :crit, n, after l, 3d
  3.3 Indicadores e aceite     :crit, o, after n, 2d
  section 4 · Defesa
  4.1 Preparação e ensaio      :crit, p, after o, 3d
```

### Indicadores de valor agregado (02/12/2026)

|Indicador|Valor|Leitura|
|-|-|-|
|BAC (orçamento no término)|**162 h**|Linha de base|
|PV (valor planejado)|**159,3 h**||
|EV (valor agregado)|**150,5 h**||
|AC (custo real)|**163 h**||
|SV = EV − PV|**−8,8 h**|Leve atraso: release (tag) e encerramento pendentes|
|CV = EV − AC|**−12,5 h**|Motor de rotas e testes custaram mais que o estimado|
|SPI = EV / PV|**0,94**|Dentro da tolerância (≥ 0,90)|
|CPI = EV / AC|**0,92**|Atenção (< 0,95)|
|EAC = BAC / CPI|**≈ 175,5 h**|Previsão de esforço total|

**Ação corretiva:** a defesa (P) consome a folga final; a publicação da release (M) é a próxima tarefa e não depende de novo código.

### Burndown (pontos de história — total 52)

|Semana|Data (sexta)|Ideal restante|Real restante|Observação|
|-|-|-|-|-|
|S0|30/10|52|52|Fim It.1: backlog priorizado, nada implementado|
|S1|06/11|39|44|US-01, US-02 (setup e motor em andamento)|
|S2|13/11|26|27|US-03, US-04, US-05 concluídas|
|S3|20/11|13|12|US-06, US-07, US-09, US-08|
|S4|27/11|0|2|US-10, US-11, US-12, US-14 concluídas; US-13 em revisão|
|S5|02/12|0|0|Backlog do MVP concluído|

```mermaid
xychart-beta
  title "Burndown — pontos restantes"
  x-axis \[S0, S1, S2, S3, S4, S5]
  y-axis "Pontos" 0 --> 55
  line \[52, 39, 26, 13, 0, 0]
  line \[52, 44, 27, 12, 2, 0]
```

## A07 · Matriz RACI

R = Responsável · A = Aprovador · C = Consultado · I = Informado. *Projeto individual: Arthur acumula os papéis de gerente, desenvolvedor e QA. Em equipe, substitua as colunas por integrantes.*

|Atividade / entrega|Arthur (GP/Dev/QA)|Prof. Uender Amaral|Usuário-piloto|
|-|-|-|-|
|1.1 Problema e visão|R/A|C|C|
|1.2 BPMN|R/A|C|I|
|1.3 Requisitos e backlog MoSCoW|R/A|C|C|
|1.4 Arquitetura, dados, UML (ADRs)|R/A|C|I|
|1.5 Protótipo de interface|R/A|I|C|
|1.6 Plano de gestão|R/A|C|—|
|2.x Implementação e testes|R/A|I|—|
|2.6 Registro de defeitos|R/A|I|C|
|3.1 Release|R/A|I|I|
|3.2 Handover e lições|R/A|I|C|
|3.3 Aceite final|R|**A**|C|
|4.1 Defesa|R/A|I|—|

## A08 · Registro de riscos (com responsável e indicador)

|ID|Risco|Prob.|Impacto|Exposição|Responsável|Indicador (gatilho)|Resposta|Status|
|-|-|-|-|-|-|-|-|-|
|RSK-01|Escopo excessivo (malha real, backend)|Alta|Alto|**9**|Arthur|Pontos adicionados após It.1 > 5|**Evitar:** *Won't* explícito; grafo simulado (ADR-002)|Mitigado (0 pts adicionados)|
|RSK-02|Concorrência com outras disciplinas|Alta|Médio|6|Arthur|SPI < 0,90 em 2 medições seguidas|**Mitigar:** WIP ≤ 2; folga antes da defesa|Monitorando (SPI 0,94)|
|RSK-03|Mapa base indisponível na defesa|Média|Alto|6|Arthur|Erro de tile no ensaio|**Mitigar:** *fallback* offline; prints/vídeo de backup|Mitigado|
|RSK-04|Estigmatização / ética / LGPD|Média|Alto|6|Arthur|Nomes reais de bairros nos dados = 0|**Evitar:** dados fictícios + aviso (ADR-003)|Mitigado|
|RSK-05|Regressões não detectadas|Média|Médio|4|Arthur|Cobertura < 85% ou CI vermelho > 1 dia|**Mitigar:** CI com limite de cobertura|Mitigado (97%)|
|RSK-06|Perda de código|Baixa|Alto|3|Arthur|Dias sem push > 2|**Mitigar:** GitHub como fonte da verdade|Monitorando|
|RSK-07|Ambiente não reproduz na banca|Média|Alto|6|Arthur|`npm ci` falha em máquina limpa|**Mitigar:** `.nvmrc`, lockfile, CI, README|Mitigado|
|RSK-08|Domínio insuficiente na arguição|Média|Alto|6|Arthur|< 90% das perguntas do guia respondidas no ensaio|**Mitigar:** guia de defesa + 2 ensaios cronometrados|Aberto|

Escala: Baixa/Baixo = 1, Média/Médio = 2, Alta/Alto = 3; exposição = prob × impacto. Revisão semanal na coluna “Status” do Kanban (Boehm, 1991 — gestão de riscos guiando prioridades).

## A09 · Plano de comunicação

|O quê|Para quem|Quando|Canal|Responsável|
|-|-|-|-|-|
|Status (Kanban + indicadores)|Professor|Semanal (sexta)|GitHub (README/Projects)|Arthur|
|Demo do incremento|Professor|Fim de cada iteração|Aula / apresentação|Arthur|
|Registro de defeitos|Todos|Ao encontrar|GitHub Issues|Arthur|
|Decisões arquiteturais|Todos|Ao decidir|ADR em `docs/adr`|Arthur|
|Release notes|Todos|Cada tag|GitHub Release + CHANGELOG|Arthur|

## A10 · Plano de qualidade

Metas: cobertura ≥ 85% de linhas (atual ≈ 97%); 0 erros de lint/tipos; 0 defeitos críticos/altos abertos; 100% das histórias *Must* com testes de aceitação automatizados. Controle: CI em todo push/PR; Definição de Pronto (docs/04 §6); revisão de PR com checklist (`.github/pull\_request\_template.md`).

## A11 · Métricas de acompanhamento

Valor agregado e burndown (acima) + métricas de fluxo do Kanban (kanban.md): **lead time médio 2,4 dias**, **throughput ≈ 3,5 cartões/semana**, **WIP médio 1,8**. Qualidade: 124 testes, ≈ 97% de cobertura, 8 defeitos (5 corrigidos).

## A12 · Encerramento

* Termo de aceite e checklist de entrega: docs/05-sustentacao-handover-e-fichas.md §3.
* Lições aprendidas: docs/fichas-dinamicas.md (Ficha 10).
* Release rastreável: tag `v1.0.0` → CHANGELOG → commits → PRs → histórias.
* Arquivamento: repositório público/privado no GitHub com README, ADRs e roteiro de retomada (docs/handover-runbook.md).

