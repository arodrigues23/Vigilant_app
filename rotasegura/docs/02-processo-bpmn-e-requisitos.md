# 02 · Processo de Negócio (BPMN), Modelo de Desenvolvimento e Requisitos

> Critério 2 da rubrica CEUB — \\\*Processo e requisitos (15% / 6 pts)\\\*.
> Artefatos: BPMN 2.0 (`docs/bpmn/processo-ocorrencia-rota-segura.bpmn`), diagrama Mermaid abaixo, histórias de usuário com critérios de aceitação em Gherkin e backlog priorizado com MoSCoW.

## 1\. Problema de negócio

Pessoas que circulam por áreas urbanas com histórico de violência armada, domínio territorial por facções, roubos e bloqueios **não têm uma forma simples de escolher o trajeto menos exposto**. Aplicativos de navegação (estilo Waze) otimizam tempo; aplicativos colaborativos (estilo Onde Tem Tiroteio) informam ocorrências, mas não **traduzem a informação em uma rota**. O RotaSegura une as duas coisas: **ocorrências colaborativas → zonas de risco → rota recomendada explicável**, considerando também **fluxo de pessoas** e **trânsito de veículos**.

|Item|Descrição|
|-|-|
|Stakeholders|Pedestres e motoristas (usuários finais), moderadores/operadores de monitoramento, professor avaliador (cliente acadêmico), comunidade (relatores anônimos)|
|Dor principal|Decidir rota sob incerteza, com informação fragmentada e atrasada|
|Proposta de valor|Rota recomendada com *safetyScore* 0–100 e justificativa (penalidades por risco, pessoas e trânsito)|
|Restrições|MVP acadêmico, 1 ciclo (out–dez/2026), sem backend, **dados 100% simulados**, sem substituir canais oficiais (190/192/193)|

## 2\. Processo modelado em BPMN 2.0

**Arquivo importável:** [`docs/bpmn/processo-ocorrencia-rota-segura.bpmn`](bpmn/processo-ocorrencia-rota-segura.bpmn) — abre no **bpmn.io / Camunda Modeler** e no **Bizagi Modeler** (*Arquivo → Importar → BPMN 2.0*). Gerado de forma reprodutível por `python3 scripts/generate-bpmn.py`.

### 2.1 Especificação textual estruturada (TO-BE)

|#|Raia|Elemento BPMN|Nome|Entrada → Saída|Regra / requisito|
|-|-|-|-|-|-|
|E1|Usuário|Evento de início|Usuário presencia ou é avisado de ocorrência|—|—|
|T1|Usuário|Tarefa de usuário|Registrar ocorrência|local, categoria, severidade, fluxo de pessoas, trânsito, descrição → relato|RF-05|
|T2|Sistema|Tarefa de serviço|Validar dados do relato|relato → relato validado / erros|RN-01, RN-02|
|G1|Sistema|Gateway exclusivo|Dados válidos?|Não → T3 · Sim → T4|—|
|T3|Usuário|Tarefa de usuário|Corrigir relato|erros → relato corrigido (volta a T2)|—|
|T4|Sistema|Tarefa de regra de negócio|Classificar risco e definir raio|severidade → raio de perigo e de atenção|RN-03|
|T5|Sistema|Tarefa de serviço|Atualizar mapa, zonas temporárias e feed ao vivo|ocorrência → zona temporária + marcador + card|RF-02, RF-06|
|G2|Sistema|Gateway paralelo|(bifurcação)|ramo de **monitoramento** ∥ ramo de **navegação**|—|
|T6|Moderação|Tarefa de usuário|Confirmar e acompanhar ocorrência|ocorrência → confirmações, log|RF-08|
|G3|Moderação|Gateway exclusivo|Situação controlada?|Sim → T7 · Não → E2|RN-04|
|E2|Moderação|Evento intermediário de timer|Reavaliar em 15 min (PT15M)|volta a T6|—|
|T7|Moderação|Tarefa de usuário|Encerrar ocorrência e remover zona temporária|status = encerrado|RN-04, RF-08|
|E3|Moderação|Evento de fim|Ocorrência encerrada|—|—|
|T8|Usuário|Tarefa de usuário|Informar destino e preferências|destino, sensibilidade a pessoas/trânsito, modo|RF-03, RF-11|
|T9|Sistema|Tarefa de serviço|Calcular rotas candidatas por perfil e safetyScore|grafo + zonas + ocorrências → rotas pontuadas|RF-04, RN-05, RN-06|
|T10|Usuário|Tarefa de usuário|Comparar rotas e escolher a recomendada|rotas → rota escolhida|RF-04|
|E4|Usuário|Evento de fim|Usuário segue rota segura|—|—|

**Regras de negócio**

* **RN-01** — Título 5–80 caracteres; descrição 10–500; categoria, severidade, fluxo de pessoas e trânsito obrigatórios.
* **RN-02** — A localização deve estar dentro da área atendida (*bounds* do grafo).
* **RN-03** — Raio de perigo por severidade: baixa 200 m · média 300 m · alta 450 m · crítica 600 m; raio de atenção = 1,6 × raio.
* **RN-04** — Estados: `ativo → em andamento → encerrado`, `em andamento → ativo` (reagravamento); **encerrado é terminal**.
* **RN-05** — Ocorrências abertas de perigo físico (alerta ao vivo, zona de risco, incêndio, ambiental, S.O.S) viram **zonas temporárias**; aglomeração e perigo de trânsito alteram o **fluxo de pessoas** e o **trânsito** dos trechos próximos.
* **RN-06** — O risco **nunca** é ignorado nas rotas sugeridas (peso ≥ 8); apenas a rota *“Mais rápida (referência)”* o ignora, e é rotulada como tal para comparação.

### 2.2 Diagrama (Mermaid — renderiza no GitHub)

```mermaid
flowchart LR
  subgraph U\\\[Usuário]
    E1((Início: presencia ocorrência)) --> T1\\\[Registrar ocorrência]
    T3\\\[Corrigir relato]
    T8\\\[Informar destino e preferências]
    T10\\\[Comparar rotas e escolher]
    E4(((Segue rota segura)))
  end
  subgraph S\\\[Sistema RotaSegura]
    T2\\\[Validar relato] --> G1{Dados válidos?}
    T4\\\[Classificar risco e raio] --> T5\\\[Atualizar mapa, zonas e feed]
    T5 --> G2{{+ paralelo}}
    T9\\\[Calcular rotas por perfil + safetyScore]
  end
  subgraph M\\\[Moderação / Operador]
    T6\\\[Confirmar e acompanhar] --> G3{Situação controlada?}
    TM(\\\[⏱ Reavaliar em 15 min])
    T7\\\[Encerrar e remover zona] --> E3(((Ocorrência encerrada)))
  end
  T1 --> T2
  G1 -- Não --> T3 --> T2
  G1 -- Sim --> T4
  G2 --> T6
  G2 --> T8 --> T9 --> T10 --> E4
  G3 -- Não --> TM --> T6
  G3 -- Sim --> T7
```

### 2.3 Processo AS-IS (antes do sistema) — para contraste na defesa

1. Usuário ouve relatos em grupos de mensagem/redes sociais (informação não estruturada, sem horário nem raio).
2. Abre o app de navegação, que sugere a rota **mais rápida**, frequentemente atravessando a área relatada.
3. Desvia “no olho”, sem saber se o desvio passa por outra área de risco, por aglomeração ou por congestionamento.

**Ganho do TO-BE:** o relato vira dado estruturado (T1–T5) e o desvio vira cálculo explicável (T9), com encerramento controlado (T6–T7) para a zona não ficar “eterna”.

## 3\. Modelo de desenvolvimento justificado

**Escolha:** **Iterativo e Incremental com práticas ágeis (Kanban + timebox de iteração)**, alinhado às 3 iterações do Projeto Integrador (Jornada e planejamento → Construção e qualidade → Entrega e sustentação) e à defesa final.

|Alternativa|Por que **não** foi escolhida|
|-|-|
|Cascata|Requisitos de risco/rota mudariam com o feedback das iterações; o professor avalia a **evolução** entre iterações — cascata só mostraria software no fim (Sommerville, cap. 2).|
|Scrum completo|Papéis e cerimônias (PO, SM, daily) pesados para equipe pequena e calendário acadêmico com outras disciplinas.|
|Espiral|Boa para risco, mas a análise formal de risco por volta é custosa; aproveitamos a ideia de **risco guiando prioridade** (Boehm, 1991) dentro do Kanban.|

**Por que se adapta ao projeto:**

1. **Entregas incrementais observáveis** em cada iteração avaliada (Larman \& Basili, 2003; Pressman \& Maxim, cap. 4).
2. **Kanban** visualiza o fluxo e limita o WIP (WIP ≤ 2 em “Em andamento”), adequado a quem divide tempo com outras disciplinas (Anderson, 2010).
3. **Incrementos verticais**: cada história atravessa UI → serviço → teste, reduzindo risco de integração tardia.
4. **Qualidade contínua**: CI no GitHub Actions a cada push/PR fecha o ciclo de feedback (Humble \& Farley, 2014).

|Iteração|Incremento entregue|Critérios mais observados|
|-|-|-|
|1 · Jornada e planejamento|Problema, BPMN, requisitos/MoSCoW, arquitetura, UML, protótipo, TAP/EAP/cronograma/riscos|1, 2, 3, 6|
|2 · Construção e qualidade|MVP (4 telas + motor de rotas), testes, CI, Kanban em uso, defeitos registrados|4, 5, 6|
|3 · Entrega e sustentação|Release v1.0.0, README, ADRs, handover, indicadores, lições aprendidas|6, 7|
|Defesa final|Retrospectiva e justificativa com autor e obra|8 (e todos)|

## 4\. Requisitos

### 4.1 Requisitos funcionais

|ID|Requisito|MoSCoW|História|
|-|-|-|-|
|RF-01|Autenticar por e-mail/senha, criar conta e acesso de demonstração|Must|US-01|
|RF-02|Exibir mapa interativo com zonas de risco (perigo + atenção) e marcadores de ocorrências|Must|US-02|
|RF-03|Buscar destino por texto ou marcar no mapa|Must|US-03|
|RF-04|Calcular rotas candidatas (mais segura, menor fluxo de pessoas, evitar trânsito, referência) com safetyScore, ETA, distância, penalidades e alertas; indicar a recomendada|Must|US-04|
|RF-05|Registrar ocorrência com localização, categoria, severidade, descrição e estimativas de fluxo de pessoas/trânsito, com validação|Must|US-05|
|RF-06|Listar ocorrências em feed ao vivo, filtrar por status e buscar por texto|Must|US-06|
|RF-07|Exibir detalhes da ocorrência: local, tempo decorrido, prioridade, ambiente, linha do tempo|Must|US-07|
|RF-08|Confirmar relato e atualizar status respeitando a máquina de estados|Should|US-08|
|RF-09|Botão S.O.S com confirmação, registro de alerta crítico e atalhos 190/192/193|Must|US-09|
|RF-10|Traçar rota evitando a área de uma ocorrência|Should|US-10|
|RF-11|Configurar preferências: sensibilidade a pessoas e trânsito, modo a pé/carro|Should|US-11|
|RF-12|Acompanhar ocorrências e ver zonas de risco na tela de Alertas|Could|US-12|
|RF-13|Compartilhar alerta (Web Share API ou área de transferência)|Could|US-13|
|RF-14|Restaurar dados de demonstração com confirmação|Should|US-14|
|RF-15|Persistir dados localmente com seed inicial rico|Must|US-14|

### 4.2 Requisitos não funcionais (ISO/IEC 25010)

|ID|Característica|Requisito|Como é verificado|
|-|-|-|-|
|RNF-01|Usabilidade|Mobile-first (≥ 360 px), tema escuro fiel à referência VIGILANT|Revisão visual · protótipo|
|RNF-02|Eficiência|4 perfis × 8 destinos < 1,5 s no total (grafo 196 nós/425 trechos)|`routing.integration.test.ts`|
|RNF-03|Segurança|Senhas com SHA-256 + salt; mensagem genérica de login; nenhum segredo no código|`authService.test.ts` · `.env.example`|
|RNF-04|Privacidade/LGPD|Dados simulados; relato anônimo; sem foto/nome de terceiros|ADR-003 · aviso na UI|
|RNF-05|Confiabilidade|Mapa base offline não derruba rotas; storage corrompido volta ao seed|`storage.test.ts` · fallback no `MapView`|
|RNF-06|Manutenibilidade|TypeScript strict, ESLint, cobertura ≥ 85% (linhas) no CI|`ci.yml`|
|RNF-07|Acessibilidade|Rótulos ARIA, foco por teclado, estados `aria-pressed`/`aria-current`|Testes usam *roles* acessíveis|
|RNF-08|Portabilidade|Rodar com `npm ci \\\&\\\& npm run dev` (Node 22, `.nvmrc`, lockfile)|README · CI|
|RNF-09|Ética|Aviso de simulação acadêmica e de canais oficiais em todas as telas principais|`auth.flow.test.tsx`|

## 5\. Histórias de usuário e critérios de aceitação (Gherkin)

**US-01 — Acessar o sistema (Must)**
*Como* usuário, *quero* entrar com e-mail e senha ou em modo demonstração, *para* usar o app com meus dados protegidos.

```gherkin
Cenário: Login com credenciais válidas
  Dado que tenho uma conta "ana@exemplo.com" com senha "Segura2026"
  Quando informo e-mail e senha e toco em "Entrar"
  Então vejo o mapa de navegação segura
Cenário: Credenciais inválidas
  Dado que informo um e-mail não cadastrado
  Quando toco em "Entrar"
  Então vejo "E-mail ou senha incorretos." sem revelar se o e-mail existe
Cenário: Acesso de demonstração
  Quando toco em "Acesso de demonstração"
  Então entro no mapa com uma sessão marcada como demonstração
```

**US-02 — Ver o risco no mapa (Must)**
*Como* pedestre, *quero* ver zonas de risco e ocorrências no mapa, *para* entender onde está o perigo.

```gherkin
Cenário: Camadas de risco
  Dado que estou autenticado
  Quando abro o mapa
  Então vejo círculos de perigo e anéis de atenção coloridos por nível
  E vejo marcadores das ocorrências não encerradas
  E posso ocultar/mostrar as zonas pelo botão de camadas
```

**US-03 — Escolher destino (Must)**
*Como* usuário, *quero* buscar um destino ou tocar no mapa, *para* iniciar o cálculo de rota.

```gherkin
Cenário: Busca por texto
  Quando digito "campus" em "Para onde?"
  Então vejo a sugestão "Campus Universitário" com a distância
Cenário: Nenhum resultado
  Quando digito "zzzz"
  Então vejo a orientação para tocar no mapa
```

**US-04 — Receber rota segura explicável (Must)**
*Como* usuário, *quero* comparar rotas com pontuação de segurança, *para* escolher a menos exposta.

```gherkin
Cenário: Rotas alternativas
  Dado que escolhi um destino
  Então vejo de 2 a 4 rotas com safetyScore, ETA, distância e penalidades
  E exatamente uma rota está marcada como "RECOMENDADA" (maior safetyScore)
Cenário: Desvio de zona crítica
  Dado que existe uma zona crítica no caminho direto
  Quando calculo as rotas
  Então a rota "Mais segura" não atravessa a zona
  E a rota "Mais rápida (referência)" exibe o alerta "Atravessa zona de risco alto ou crítico"
```

**US-05 — Registrar ocorrência (Must)**
*Como* cidadão, *quero* relatar uma ocorrência, *para* alertar outras pessoas.

```gherkin
Cenário: Relato válido
  Dado que abri "Registrar ocorrência"
  Quando preencho título, severidade, local e descrição válidos e envio
  Então a ocorrência aparece no topo do feed com status "Urgente"
  E o mapa passa a considerá-la no cálculo de rotas
Cenário: Relato inválido
  Quando envio o formulário vazio
  Então vejo mensagens de erro nos campos obrigatórios e nada é registrado
```

**US-06 — Acompanhar o feed (Must)**

```gherkin
Cenário: Filtro por status
  Dado que há ocorrências urgentes, em andamento e encerradas
  Quando seleciono "Encerrado"
  Então vejo apenas ocorrências encerradas
Cenário: Busca
  Quando busco "incêndio"
  Então vejo apenas "Incêndio ativo"
```

**US-07 — Detalhar ocorrência (Must)**

```gherkin
Cenário: Detalhes ao vivo
  Quando abro uma ocorrência
  Então vejo título, prioridade, local, tempo decorrido atualizado a cada segundo, confirmações e a linha do tempo
```

**US-08 — Atualizar ocorrência (Should)**

```gherkin
Cenário: Encerrar ocorrência
  Dado uma ocorrência "Em andamento"
  Quando toco em "Encerrar ocorrência"
  Então o status muda para "Encerrado", a linha do tempo registra a mudança
  E a zona temporária deixa de influenciar as rotas
Cenário: Encerrada é terminal
  Dado uma ocorrência encerrada
  Então não vejo ações de mudança de status
```

**US-09 — Pedir socorro (Must)**

```gherkin
Cenário: S.O.S com confirmação
  Quando toco em "S.O.S"
  Então vejo os atalhos 190, 192 e 193
  E somente após "CONFIRMAR S.O.S" um alerta crítico é registrado no feed
```

**US-10 — Rota evitando área (Should)**

```gherkin
Cenário: Evitar ocorrência específica
  Dado que estou nos detalhes de uma ocorrência
  Quando toco em "Rota evitando área"
  Então o mapa exibe "Evitando área: <título>" e cria uma zona crítica de desvio
```

**US-11 — Preferências (Should)**

```gherkin
Cenário: Sensibilidade a pessoas
  Quando ajusto "Evitar fluxo de pessoas" para 100%
  Então a penalidade de pessoas no safetyScore passa a ter peso máximo
```

**US-12 — Alertas e acompanhamento (Could)** · **US-13 — Compartilhar alerta (Could)** · **US-14 — Restaurar dados (Should)**

```gherkin
Cenário: Acompanhar
  Quando toco em "Acompanhar" numa ocorrência
  Então ela aparece em "Acompanhando" na tela de Alertas
Cenário: Compartilhar
  Quando toco em compartilhar
  Então o texto do alerta (com aviso de simulação) é enviado/copiado
Cenário: Restaurar
  Quando toco em "Restaurar dados padrão" e confirmo
  Então o cenário inicial é recriado, mantendo minha conta e sessão
```

## 6\. Backlog priorizado (MoSCoW)

|Prioridade|Itens|Pontos|Iteração|
|-|-|-|-|
|**Must**|US-01, US-02, US-03, US-04, US-05, US-06, US-07, US-09|34|2|
|**Should**|US-08, US-10, US-11, US-14|13|2–3|
|**Could**|US-12, US-13|5|3|
|**Won't (nesta versão)**|Notificações push reais; integração com dados oficiais (SSP/190); malha viária real (OSRM/GraphHopper); câmeras ao vivo reais; backend multiusuário com moderação; navegação curva a curva por voz|—|Roadmap|

Técnica de priorização: **MoSCoW** (Clegg \& Barker, 1994), com regra de que *Must* ≤ 60% do esforço total (34 de 52 pontos = 65% — aceito conscientemente porque o MVP precisa das 4 telas da referência; as *Should* foram concluídas na iteração 3). Estimativas em pontos de história (Cohn, 2004).

## 7\. Mapa de requisitos (visão Miro)

```mermaid
mindmap
  root((RotaSegura))
    Navegação segura
      RF-02 Mapa e camadas
      RF-03 Destino
      RF-04 Rotas + safetyScore
      RF-10 Evitar área
      RF-11 Preferências
    Ocorrências colaborativas
      RF-05 Registrar
      RF-06 Feed e filtros
      RF-07 Detalhes
      RF-08 Status e confirmação
      RF-13 Compartilhar
    Emergência
      RF-09 S.O.S + 190/192/193
    Conta e dados
      RF-01 Autenticação
      RF-14 Restaurar
      RF-15 Persistência
    Qualidade
      RNF-02 Desempenho
      RNF-03 Segurança
      RNF-04 LGPD/ética
      RNF-06 Cobertura
```

