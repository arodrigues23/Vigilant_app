# Quadro Kanban — RotaSegura

> Espelho do quadro do \*\*GitHub Projects\*\* (ou Trello). Cada cartão aponta para a história (US), o requisito (RF/RNF) e o branch/PR que o entregou — o quadro é \*\*coerente com o repositório\*\* (ver `git log --graph`). Atualizado em \*\*02/12/2026\*\*.

**Políticas explícitas** (Anderson, 2010): WIP máx. **2** em *Em andamento* e **2** em *Revisão*; um cartão só entra em *Concluído* se cumprir a Definição de Pronto (docs/04 §6); bloqueios recebem a etiqueta  e são tratados antes de puxar trabalho novo; classes de serviço:  urgente (defeito crítico),  padrão,  data fixa (entregas de iteração).

## Estado atual

| Backlog| A fazer (It. 3/Defesa)| Em andamento (WIP 2)| Revisão / PR (WIP 2)| Concluído|
|-|-|-|-|-|
|DEF-006 Malha viária real (OSRM) — *Won't*| Ensaio 2 da defesa (cronometrado 18 min)| **Publicar release v1.0.0** (tag + GitHub Release) — 3.1|—|52/52 pontos do MVP (lista abaixo)|
|DEF-007 Expiração de sessão| Preencher fichas 5 e 6 com nomes da equipe/datas| **Ensaio 1 da defesa** — 4.1|||
|DEF-008 KDF lento (Argon2/PBKDF2)|||||
|Notificações push (*Won't*)|||||
|Backend multiusuário + moderação (*Won't*)|||||
|Dados oficiais SSP (*Won't*)|||||

### &#x20;Concluído (com rastreabilidade)

|Cartão|Pontos|Requisitos|Branch / PR|Iteração|Lead time|
|-|-|-|-|-|-|
|Problema, visão, BPMN|—|—|`docs/iteracao-1`|1|5 d|
|Requisitos, histórias, MoSCoW|—|RF-01..15|`docs/iteracao-1`|1|3 d|
|Arquitetura, dados, UML, protótipo|—|RNF-01..09|`docs/iteracao-1`|1|4 d|
|TAP, EAP, cronograma, RACI, riscos|—|—|`docs/iteracao-1`|1|4 d|
|Ambiente, lint, CI|—|RNF-06, RNF-08|`chore/setup`|2|1 d|
|US-04 Rotas seguras explicáveis|8|RF-04|`feat/motor-rotas`|2|4 d|
|US-10 Rota evitando área|3|RF-10|`feat/motor-rotas`|2|1 d|
|US-11 Preferências|3|RF-11|`feat/motor-rotas` + `feat/central-ocorrencias`|2|2 d|
|US-05 Registrar ocorrência|5|RF-05|`feat/ocorrencias` + `feat/central-ocorrencias`|2|3 d|
|US-08 Atualizar status/confirmar|3|RF-08|`feat/ocorrencias`|2|2 d|
|US-14 Restaurar dados / persistência|4|RF-14, RF-15|`feat/ocorrencias`|2|2 d|
|US-01 Acessar o sistema|3|RF-01|`feat/ocorrencias` + `feat/telas-login-mapa`|2|2 d|
|US-02 Ver risco no mapa|5|RF-02|`feat/telas-login-mapa`|2|3 d|
|US-03 Escolher destino|3|RF-03|`feat/telas-login-mapa`|2|2 d|
|US-06 Feed e filtros|3|RF-06|`feat/central-ocorrencias`|2|2 d|
|US-07 Detalhes da ocorrência|3|RF-07|`feat/central-ocorrencias`|2|2 d|
|US-09 S.O.S|4|RF-09|`feat/telas-login-mapa` + `feat/central-ocorrencias`|2|2 d|
|US-12 Alertas e acompanhamento|3|RF-12|`feat/central-ocorrencias`|3|1 d|
|US-13 Compartilhar alerta|2|RF-13|`feat/central-ocorrencias`|3|1 d|
|Testes de integração (UI e serviços)|—|RNF-02, RNF-09|`test/integracao`|2|3 d|
|DEF-001 a DEF-005|—|—|PRs acima|2|0,6 d (média)|
|ADRs, handover, fichas, defesa, README|—|Critérios 7 e 8|`docs/sustentacao`|3|3 d|

## Métricas de fluxo

|Métrica|Valor|Como foi medido|
|-|-|-|
|Throughput|≈ 3,5 cartões/semana|Cartões concluídos ÷ semanas (It. 2–3)|
|Lead time médio|2,4 dias|Entrada em *A fazer* → *Concluído*|
|WIP médio|1,8|Média diária de *Em andamento*|
|Bloqueios|1 (DEF-002, 0,5 d)|Etiqueta |

```mermaid
flowchart LR
  BL\[ Backlog] --> TD\[ A fazer] --> IP\[ Em andamento<br/>WIP 2] --> RV\[ Revisão / PR<br/>WIP 2 · CI verde] --> DN\[ Concluído<br/>DoD]
  RV -- CI vermelho ou ajuste --> IP
```

## Como manter no GitHub Projects

1. Crie um *Project (board)* no repositório com as 5 colunas acima e o campo numérico **Pontos**.
2. Crie uma issue por história (`.github/ISSUE\_TEMPLATE/user\_story.md`) e por defeito (`bug\_report.md`), com labels `must/should/could/wont` e `severity:\*`.
3. Vincule PRs às issues (`closes #N` na descrição) — o cartão move sozinho para *Concluído* no merge.
4. Toda sexta: atualize burndown e valor agregado em `plano-simplificado-A01-A12.\*`.

