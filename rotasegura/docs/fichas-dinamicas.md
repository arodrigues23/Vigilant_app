# Fichas do Caderno de Dinâmicas (1 a 10) — rascunhos preenchidos

> A rubrica cita explicitamente: \*\*Ficha 1\*\* (linha do tempo), \*\*Ficha 3\*\* (matriz de rastreabilidade), \*\*Fichas 4, 8 e 10\*\* (sustentação/encerramento) e \*\*Fichas 5 e 6\*\* (apresentação/defesa). As demais (2, 7, 9) foram preenchidas com o tema mais provável para a sequência; \*\*ajuste os títulos ao Caderno oficial\*\* se forem diferentes — o conteúdo já está pronto para ser transcrito.

\---

## Ficha 1 — Linha do tempo da jornada

|Quando|Etapa|O que foi feito|Artefato|Decisão-chave|
|-|-|-|-|-|
|13–15/10|U1|Problema, personas, AS-IS|TAP, docs/02 §1|Opção B: rotas seguras|
|16–20/10|U2|BPMN TO-BE com 3 raias|`.bpmn` + Mermaid|Incluir encerramento com timer para zona não ficar “eterna”|
|21–26/10|U3|15 RF, 9 RNF, 14 US, MoSCoW|docs/02 §4–6|4 itens *Won't* para conter o escopo|
|27–30/10|U4|Arquitetura, ER/SQL, UML, protótipo|docs/03, ADRs|Grafo simulado + Dijkstra multiperfil|
|03–16/11|U5|MVP e versionamento|`src/`, branches|Domínio puro em `services/`|
|17–23/11|U6|124 testes, CI, 8 defeitos|docs/04|Limite de cobertura no CI|
|24/11–03/12|U7|Release, handover, lições|docs/05, CHANGELOG|SemVer + release automatizada|

(Versão completa e diagrama *timeline*: [01-jornada-e-rastreabilidade.md §3](01-jornada-e-rastreabilidade.md).)

## Ficha 2 — Problema, stakeholders e proposta de valor (canvas)

|Bloco|Conteúdo|
|-|-|
|Problema|Escolher trajeto sem passar por áreas de conflito armado, domínio territorial, aglomerações ou gargalos de trânsito|
|Para quem|Pedestres que voltam à noite; motoristas de aplicativo; moradores de áreas vizinhas a zonas conflagradas|
|Alternativas atuais|Waze/Google Maps (otimizam tempo); OTT/grupos de mensagem (informam, não roteiam)|
|Proposta de valor|Rota recomendada com **safetyScore 0–100** e justificativa em 3 penalidades|
|Métrica de sucesso|% de rotas recomendadas que não cruzam zona alta/crítica (meta 100% quando existe alternativa)|
|Riscos éticos|Estigmatização, exposição de pessoas → dados fictícios, relato anônimo, aviso de simulação|

## Ficha 3 — Matriz de rastreabilidade

Ver a matriz completa em [01-jornada-e-rastreabilidade.md §4](01-jornada-e-rastreabilidade.md). Extrato:

|Problema|BPMN|Requisito|História|Projeto|Código|Teste|
|-|-|-|-|-|-|-|
|Evitar zonas de risco|T9|RF-04 (Must)|US-04|ADR-002, Seq. UC03|`routeEngine.computeRoutes`|`routeEngine.test` “desvia da zona crítica”|
|Relatar ocorrência|T1–T3|RF-05 (Must)|US-05|Seq. UC04, ER `INCIDENT`|`incidentService.createIncident`|`emergency.flow` “registrar ocorrência…”|
|Encerrar ocorrência|G3, T7|RF-08 (Should)|US-08|Diagrama de estados|`transitionStatus`|`routing.integration` “rota restaurada”|

## Ficha 4 — Definição de pronto e aceite

**Definição de Pronto:** Gherkin atendido · teste automatizado (feliz + erro) · `npm run ci` verde · PR revisado · docs/ADR atualizados · cartão no Kanban com link do PR.
**Aceite:** termo e roteiro com usuário-piloto em [05-sustentacao-handover-e-fichas.md §3](05-sustentacao-handover-e-fichas.md).

## Ficha 5 — Roteiro da apresentação (15–20 min)

|Min.|Bloco|Conteúdo|Quem|Artefato na tela|
|-|-|-|-|-|
|0–2|Problema|Dor, personas, AS-IS vs TO-BE|Arthur|docs/02 §1|
|2–4|Processo|BPMN (3 raias, gateways, timer)|Arthur|`.bpmn` no bpmn.io|
|4–6|Requisitos|MoSCoW, 1 história com Gherkin|Arthur|docs/02 §5–6|
|6–9|Projeto|Camadas, ER, sequência UC03, ADR-002 (fórmula)|Arthur|docs/03|
|9–13|**Demo ao vivo**|Login demo → rota até Campus → registrar ocorrência crítica na rota → recálculo → encerrar → S.O.S|Arthur|App|
|13–15|Qualidade|CI verde, cobertura, defeitos|Arthur|GitHub Actions, docs/04|
|15–17|Gestão|Caminho crítico, SPI/CPI, burndown, Kanban|Arthur|docs/management|
|17–19|Sustentação|Release, handover, lições|Arthur|Release, docs/05|
|19–20|Fechamento|Próximos passos (OSM real, backend)|Arthur|README|

Plano B da demo: se a rede falhar, o mapa entra em modo offline e as rotas continuam; ter prints em `docs/img/`.

## Ficha 6 — Preparação para a arguição (decisão → autor e obra)

Banco de perguntas e respostas completo em [06-guia-defesa-e-referencias.md](06-guia-defesa-e-referencias.md). Mínimo a dominar:

|Decisão|Justificativa em 1 frase|Autor e obra|
|-|-|-|
|Iterativo-incremental + Kanban|Entregas avaliadas por iteração e tempo irregular → fluxo com WIP limitado|Sommerville (2018); Anderson (2010)|
|BPMN 2.0|Notação padrão OMG entendida por negócio e TI|OMG (2014)|
|MoSCoW|Prioridade explícita que protege o prazo|Clegg \& Barker (1994)|
|Arquitetura em camadas, domínio puro|Testabilidade e troca de UI/infra|Martin (2019); Fowler (2002)|
|Dijkstra multiperfil|Ótimo para custos não negativos; explicável|Dijkstra (1959); Cormen et al.|
|Pirâmide de testes + CI|Feedback rápido e barato|Cohn (2009); Humble \& Farley (2014)|
|ADRs|Memória das decisões para quem assume|Nygard (2011)|
|Valor agregado|Mede prazo e custo com um número|PMI (2021)|

## Ficha 7 — Retrospectiva de iteração

|Iteração| Manter| Parar| Começar|
|-|-|-|-|
|1|Modelar o BPMN antes dos requisitos|Escrever requisito sem critério de aceite|Gherkin para toda história|
|2|Testar o domínio antes da tela|*Mocks* manuais de API do navegador (DEF-002)|Revisar asserções em PR (DEF-003)|
|3|Automatizar release pela tag|Deixar documentação para o fim|Atualizar CHANGELOG a cada PR|

## Ficha 8 — Handover / roteiro de retomada

Ver [handover-runbook.md](handover-runbook.md): pré-requisitos, 1 comando para subir, mapa do código, problemas comuns, processo de mudança, implantação, contatos e débitos.

## Ficha 9 — Indicadores e status report (02/12/2026)

|Indicador|Valor|Meta|Situação|
|-|-|-|-|
|SPI|0,94|≥ 0,90|🟢|
|CPI|0,92|≥ 0,95|🟡|
|Pontos concluídos|52/52|52|🟢|
|Testes / cobertura|124 / ≈ 97%|≥ 80 / ≥ 85%|🟢|
|Defeitos críticos abertos|0|0|🟢|
|Riscos altos abertos|1 (RSK-08 defesa)|0|🟡 — ensaios agendados|
|Release|pendente de tag|v1.0.2|🟡|

## Ficha 10 — Lições aprendidas e encerramento

1. **Explicabilidade vale mais que sofisticação** em um sistema que influencia decisões de segurança: a banca e o usuário entendem “100 − 60·risco − 20·pessoas − 20·trânsito”.
2. **Domínio puro paga a conta dos testes**: 100% de cobertura em `services/` sem nenhum *mock*.
3. **Cobertura não é verificação**: DEF-003 mostrou um teste verde que não testava nada.
4. **Estimativa do núcleo algorítmico estourou \~22%** (H: 18 h → 22 h); reservar folga em tarefas com incerteza técnica.
5. **Ética é requisito**: tratar dados sensíveis como fictícios desde o início evitou retrabalho e riscos LGPD.
6. **Escopo protegido por *Won't*** explícito foi o principal fator para não estourar o prazo.

Encerramento: release `v1.0.0`, termo de aceite (docs/05 §3), repositório com handover. Próximos passos: OSM real, backend PostGIS, E2E com Playwright.

