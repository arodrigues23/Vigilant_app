# 06 · Guia de Defesa Individual, Arguição e Referências

> Critério 8 da rubrica CEUB — \\\*Apresentação e defesa (10% / 4 pts)\\\*: “todos respondem sobre qualquer parte do Projeto Integrador e justificam as decisões \\\*\\\*citando autor e obra\\\*\\\*”. Use com a Ficha 5 (roteiro) e a Ficha 6 (preparação).

## 1\. Como usar este guia

1. Estude a tabela da §2 (critério → decisão → autor/obra → evidência) até conseguir explicar cada linha em 30 segundos.
2. Treine as perguntas da §3 em voz alta, cronometrando **≤ 1 minuto** por resposta, sempre no formato **Decisão → Porquê → Autor/obra → Evidência no repositório**.
3. Faça a demo da Ficha 5 duas vezes antes da defesa (meta: 4 min, sem improviso).
4. Em equipe: cada integrante deve responder a **qualquer** linha — sorteiem perguntas entre si.

## 2\. Mapa critério → decisão → fundamento

|Critério|Decisão técnica|Justificativa|Autor e obra|Evidência|
|-|-|-|-|-|
|1 Jornada|Rastreabilidade bidirecional problema→release|Mudança em um requisito mostra impacto em projeto, código e teste|Sommerville, *Engenharia de Software*, cap. 4 (gerenciamento de requisitos)|docs/01 §4|
|2 Processo|BPMN 2.0 com raias, gateways e timer|Notação padronizada, compreensível por negócio e TI, importável em ferramentas|OMG, *BPMN 2.0.2* (2014)|`.bpmn`, docs/02 §2|
|2 Processo|Iterativo-incremental + Kanban|Feedback a cada iteração; WIP limitado para tempo irregular|Sommerville, cap. 2; Larman \& Basili (2003); Anderson, *Kanban* (2010)|docs/02 §3|
|2 Requisitos|Histórias + Gherkin|Critérios testáveis, linguagem do usuário|Cohn, *User Stories Applied* (2004)|docs/02 §5|
|2 Requisitos|MoSCoW|Protege o prazo com *Won't* explícito|Clegg \& Barker, *Case Method Fast-Track* (1994)|docs/02 §6|
|2 Requisitos|RNF por ISO/IEC 25010|Vocabulário padrão de qualidade|ISO/IEC 25010|docs/02 §4.2|
|3 Projeto|Camadas com domínio puro|Separação de responsabilidades, testabilidade|Martin, *Arquitetura Limpa* (2019); Pressman \& Maxim, cap. 10|docs/03 §1, ADR-001|
|3 Projeto|*Service Layer* + *Repository*|Isola regras e persistência; troca localStorage→API|Fowler, *Patterns of Enterprise Application Architecture* (2002); Evans, *Domain-Driven Design* (2003)|`services/`, `storage.ts`|
|3 Projeto|UML: casos de uso, classes, sequência, estados, implantação|Visões complementares do sistema (4+1)|Booch, Rumbaugh \& Jacobson, *UML — Guia do Usuário*; Fowler, *UML Essencial*; Kruchten (1995)|docs/03 §3|
|3 Projeto|Protótipo de alta fidelidade = MVP|Valida usabilidade com o artefato real|Nielsen, *Usability Engineering* (1993)|docs/03 §4|
|3 Algoritmo|Dijkstra multiperfil + safetyScore|Ótimo para pesos não negativos; explicável; testável|Dijkstra (1959); Cormen et al., *Algoritmos*, cap. 24|ADR-002|
|4 Ambiente|1 comando, lockfile, `.nvmrc`, `.env.example`|Reprodutibilidade por terceiros; sem segredos|Humble \& Farley, *Entrega Contínua* (2014)|README|
|4 Versionamento|Branches + PR + Conventional Commits + SemVer|Histórico legível, revisão, releases rastreáveis|Chacon \& Straub, *Pro Git* (2014); Conventional Commits 1.0.0; SemVer 2.0.0|git-workflow.md|
|5 Qualidade|Pirâmide de testes + Testing Library|Base unitária rápida; UI testada como o usuário usa|Cohn, *Succeeding with Agile* (2009); Beck, *TDD* (2010)|docs/04|
|5 Qualidade|CI com limite de cobertura|Falha cedo, integração contínua|Humble \& Farley (2014); Fowler, *Continuous Integration* (2006)|`ci.yml`|
|5 Qualidade|Defeitos com causa raiz|Aprender com falhas, prevenir recorrência|Pressman \& Maxim, cap. 19–21; Sommerville, cap. 8|defects-and-issues.md|
|6 Gestão|TAP, EAP, cronograma, caminho crítico, RACI, riscos, valor agregado|Controle objetivo de escopo, prazo e custo|PMI, *PMBOK® Guide* 7ª ed. (2021); Boehm, *Software Risk Management* (1991)|docs/management|
|7 Sustentação|ADRs + runbook + CHANGELOG|Memória de decisões e transferência de conhecimento|Nygard, *Documenting Architecture Decisions* (2011); Sommerville, cap. 9 (evolução)|docs/adr, handover|
|Ética|Dados fictícios, relato anônimo, aviso de canais oficiais|Minimização e finalidade; evitar dano|Lei 13.709/2018 (LGPD), art. 6º; ACM *Code of Ethics* (2018)|ADR-003|
|Segurança|Hash + salt, mensagem genérica|Evitar senha em claro e enumeração de usuários|OWASP ASVS 4.0.3, V2|`authService.ts`|

## 3\. Banco de perguntas da arguição (com respostas-modelo)

### Problema e processo

1. **Por que esse problema é relevante para Engenharia de Software?** — Porque exige transformar informação colaborativa e incerta em decisão automatizada e explicável, com requisitos de confiabilidade, ética e usabilidade — exatamente a ponte necessidade→sistema que Sommerville descreve como objetivo da ES. Evidência: docs/02 §1.
2. **Por que BPMN e não um fluxograma?** — BPMN é padrão OMG com semântica precisa (gateways exclusivo/paralelo, eventos de timer, raias de responsabilidade), importável em Bizagi/Camunda. O timer de 15 min modela a reavaliação, algo que fluxograma não expressa formalmente. OMG, BPMN 2.0.2.
3. **Qual a diferença entre o gateway exclusivo e o paralelo no seu modelo?** — G1/G3 escolhem **um** caminho (dados válidos? situação controlada?); G2 abre **os dois** ramos simultâneos: monitoramento pela moderação e navegação pelo usuário.
4. **Por que iterativo-incremental e não cascata?** — Requisitos de rota mudaram com o feedback (ex.: DEF-004 mudou o modo padrão); a disciplina avalia evolução por iteração. Sommerville cap. 2; Larman \& Basili (2003).
5. **Por que Kanban e não Scrum?** — Disponibilidade semanal irregular; WIP limitado controla o fluxo sem exigir compromisso fixo de sprint. Anderson (2010).

### Requisitos

6. **Como priorizou o backlog?** — MoSCoW: *Must* = sem isso não há MVP (4 telas + rota segura); *Won't* explícito (OSM real, backend, push) protegeu o prazo. Clegg \& Barker (1994).
7. **Mostre um requisito do início ao fim.** — RF-04 ← tarefa T9 do BPMN → US-04 com Gherkin “Desvio de zona crítica” → ADR-002 e sequência UC03 → `computeRoutes` → teste “a rota mais segura desvia da zona crítica” → release v1.0.0. docs/01 §5.
8. **Dê um exemplo de requisito não funcional verificável.** — RNF-02: 4 perfis × 8 destinos < 1,5 s; verificado em `routing.integration.test.ts`.

### Projeto e algoritmo

9. **Explique a fórmula do safetyScore.** — `100 − 60·(0,6·risco médio + 0,4·risco máximo) − 20·pessoas·preferência − 20·trânsito·preferência`. O risco pesa 60% porque segurança é o propósito; o risco **máximo** impede que um trecho crítico curto seja diluído num trajeto longo. ADR-002.
10. **Por que Dijkstra e não A\*?** — Grafo pequeno (196 nós): Dijkstra resolve em milissegundos; A\* exigiria heurística admissível difícil com custos multiplicativos. Dijkstra (1959); Cormen cap. 24.
11. **Por que não bloquear a zona de risco (custo infinito)?** — Pode não haver alternativa e o usuário ficaria sem rota; com penalidade alta o algoritmo desvia quando possível e **alerta** quando não. RN-06.
12. **Como o fluxo de pessoas e o trânsito entram?** — Cada trecho tem valores basais (vias arteriais, polos de concentração) elevados por ocorrências de aglomeração/trânsito próximas; os perfis “Menor fluxo de pessoas” e “Evitar trânsito” aumentam esses pesos, sem zerar o risco.
13. **Por que arquitetura em camadas?** — Domínio puro sem React/DOM → testável e substituível (UI nativa ou backend no futuro). Martin (2019); Fowler (2002).
14. **Explique o diagrama de sequência do registro de ocorrência.** — Modal valida via `incidentService`; inválido → erros por campo; válido → `createIncident` → `dispatch(ADD\\\_INCIDENT)` → `useEffect` persiste → mapa/feed recalculam. docs/03 §3.4.
15. **Por que o modelo de dados não persiste zonas temporárias?** — Elas derivam das ocorrências abertas; persistir criaria duas fontes da verdade (integridade, regra 5 de docs/03 §2.2).

### Implementação, versionamento e ambiente

16. **Como alguém roda seu projeto?** — `npm ci \\\&\\\& npm run dev`; Node fixado em `.nvmrc`; sem segredos (`.env.example`). Humble \& Farley (2014).
17. **Qual sua estratégia de branches?** — `main` (releases), `develop` (integração), `feat/\\\*`, `fix/\\\*`, `docs/\\\*`, `test/\\\*`; PR com CI obrigatório e merge `--no-ff`. Chacon \& Straub, *Pro Git*.
18. **O que é um commit semântico?** — Mensagem `tipo(escopo): descrição` (Conventional Commits) que permite gerar CHANGELOG e entender a história.

### Qualidade

19. **Que tipos de teste existem?** — Unitários do domínio, integração de serviços e integração de UI com Testing Library (via *roles* acessíveis); estáticos (TS strict, ESLint). Pirâmide de Cohn (2009).
20. **Cobertura de 97% garante qualidade?** — Não: DEF-003 foi um teste verde que não verificava nada. Cobertura é condição necessária, não suficiente; por isso revisamos asserções. Beck (2010).
21. **Como testou o mapa (Leaflet) se ele não roda no jsdom?** — `MapView` é substituído por um *mock* que expõe as props; o Leaflet real tem roteiro manual (docs/04 §4). Limitação declarada; próximo passo E2E com Playwright.
22. **Conte um defeito e sua causa raiz.** — DEF-005: rotas duplicadas quando perfis coincidiam; causa: candidatos independentes por perfil; correção: chave pelo caminho e acúmulo de perfis; teste específico.

### Gestão

23. **Qual é o caminho crítico?** — A→B→C→D→G→(H∥I)→K→L→N→O→P, 36 dias úteis; atrasar o motor de rotas (H) atrasa a entrega. PMBOK 7ª ed.
24. **Interprete SPI 0,94 e CPI 0,92.** — Entregamos 94% do planejado até a data e cada hora gasta rendeu 0,92 h de trabalho planejado; EAC ≈ 175,5 h. Causa: motor de rotas e testes subestimados (lição 4).
25. **Dê um risco com responsável e indicador.** — RSK-03, mapa indisponível na defesa; responsável Arthur; indicador: erro de tile no ensaio; resposta: *fallback* offline + prints.
26. **Por que RACI num projeto individual?** — Explicita quem aprova (professor no aceite) e quem é consultado (usuário-piloto); em equipe, basta substituir as colunas.

### Sustentação, ética e futuro

27. **Se eu assumir amanhã, por onde começo?** — `docs/handover-runbook.md`: 1 comando, mapa do código, problemas comuns, processo de mudança.
28. **Por que usar dados fictícios?** — Rotular bairros reais estigmatiza comunidades e pode expor pessoas; LGPD art. 6º (finalidade, necessidade). ADR-003.
29. **O app substitui a polícia?** — Não. Aviso permanente e S.O.S direcionando a 190/192/193; o app apoia a decisão de rota.
30. **Qual seria a próxima versão?** — Grafo do OSM real mantendo a função de custo; backend PostGIS (schema já em docs/03); feed em tempo real por WebSocket; E2E.

## 4\. Referências

* ACM. *ACM Code of Ethics and Professional Conduct*. 2018.
* ANDERSON, David J. *Kanban: Successful Evolutionary Change for Your Technology Business*. Sequim: Blue Hole Press, 2010.
* BECK, Kent. *TDD: desenvolvimento guiado por testes*. Porto Alegre: Bookman, 2010.
* BOEHM, Barry W. Software risk management: principles and practices. *IEEE Software*, v. 8, n. 1, p. 32–41, 1991.
* BOOCH, Grady; RUMBAUGH, James; JACOBSON, Ivar. *UML: guia do usuário*. 2. ed. Rio de Janeiro: Elsevier, 2006.
* BRASIL. *Lei nº 13.709, de 14 de agosto de 2018* — Lei Geral de Proteção de Dados Pessoais (LGPD).
* CHACON, Scott; STRAUB, Ben. *Pro Git*. 2. ed. Apress, 2014. Disponível em: https://git-scm.com/book.
* CLEGG, Dai; BARKER, Richard. *Case Method Fast-Track: a RAD approach*. Addison-Wesley, 1994.
* COHN, Mike. *User Stories Applied: for agile software development*. Addison-Wesley, 2004.
* COHN, Mike. *Succeeding with Agile: software development using Scrum*. Addison-Wesley, 2009.
* CONVENTIONAL COMMITS. *Conventional Commits 1.0.0*. Disponível em: https://www.conventionalcommits.org.
* CORMEN, Thomas H. et al. *Algoritmos: teoria e prática*. 3. ed. Rio de Janeiro: Elsevier, 2012.
* DIJKSTRA, Edsger W. A note on two problems in connexion with graphs. *Numerische Mathematik*, v. 1, p. 269–271, 1959.
* DRIESSEN, Vincent. *A successful Git branching model*. 2010. Disponível em: https://nvie.com/posts/a-successful-git-branching-model/.
* EVANS, Eric. *Domain-Driven Design: tackling complexity in the heart of software*. Addison-Wesley, 2003.
* FOWLER, Martin. *Patterns of Enterprise Application Architecture*. Addison-Wesley, 2002.
* FOWLER, Martin. *UML essencial*. 3. ed. Porto Alegre: Bookman, 2005.
* FOWLER, Martin. *Continuous Integration*. 2006. Disponível em: https://martinfowler.com/articles/continuousIntegration.html.
* HUMBLE, Jez; FARLEY, David. *Entrega contínua*. Porto Alegre: Bookman, 2014.
* ISO/IEC. *ISO/IEC 25010 — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model*.
* KRUCHTEN, Philippe. The 4+1 view model of architecture. *IEEE Software*, v. 12, n. 6, p. 42–50, 1995.
* LARMAN, Craig; BASILI, Victor R. Iterative and incremental development: a brief history. *IEEE Computer*, v. 36, n. 6, p. 47–56, 2003.
* MARTIN, Robert C. *Arquitetura limpa: o guia do artesão para estrutura e design de software*. Rio de Janeiro: Alta Books, 2019.
* NIELSEN, Jakob. *Usability Engineering*. San Francisco: Morgan Kaufmann, 1993.
* NYGARD, Michael. *Documenting Architecture Decisions*. 2011. Disponível em: https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions.
* OMG — Object Management Group. *Business Process Model and Notation (BPMN), Version 2.0.2*. 2014.
* OWASP. *Application Security Verification Standard 4.0.3*. 2021.
* PMI — Project Management Institute. *Guia PMBOK®*. 7. ed. Newtown Square: PMI, 2021.
* PRESSMAN, Roger S.; MAXIM, Bruce R. *Engenharia de software: uma abordagem profissional*. 9. ed. Porto Alegre: AMGH, 2021.
* SEMVER. *Semantic Versioning 2.0.0*. Disponível em: https://semver.org.
* SOMMERVILLE, Ian. *Engenharia de software*. 10. ed. São Paulo: Pearson, 2018.

> Os números de capítulo citados referem-se às edições acima; se a biblioteca do CEUB tiver outra edição, confira o capítulo equivalente pelo título (ex.: “Engenharia de requisitos”, “Projeto de arquitetura”, “Teste de software”).

