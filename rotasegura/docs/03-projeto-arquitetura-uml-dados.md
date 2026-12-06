# 03 · Projeto do Sistema — Arquitetura, Modelo de Dados, UML e Protótipo

> Critério 3 da rubrica CEUB — \\\*Projeto do sistema (10% / 4 pts)\\\*. Decisões formalizadas em \\\[ADR-001](adr/ADR-001-arquitetura-e-stack.md), \\\[ADR-002](adr/ADR-002-algoritmo-rotas-seguras.md) e \\\[ADR-003](adr/ADR-003-modelo-dados-e-simulacao.md).

## 1\. Arquitetura

**Estilo:** SPA (*Single Page Application*) em **arquitetura em camadas** com **núcleo de domínio puro** (funções sem React nem I/O), inspirada em *Clean Architecture* (Martin, 2019) e no padrão *Service Layer* + *Repository* (Fowler, 2002; Evans, 2003).

```mermaid
flowchart TB
  subgraph P\\\[Camada de Apresentação — React + Tailwind]
    S1\\\[LoginScreen] --- S2\\\[MapScreen] --- S3\\\[EmergencyScreen] --- S4\\\[IncidentDetailScreen]
    S5\\\[AlertsScreen] --- S6\\\[ProfileScreen]
    C1\\\[MapView · Leaflet] --- C2\\\[ReportIncidentModal] --- C3\\\[SosModal] --- C4\\\[AppShell]
  end
  subgraph A\\\[Camada de Aplicação — Estado]
    R\\\[appReducer puro] --- X\\\[AppContext · useReducer]
  end
  subgraph D\\\[Camada de Domínio — serviços puros e testáveis]
    RE\\\[routeEngine] --- CG\\\[cityGraph] --- G\\\[geo]
    IS\\\[incidentService] --- AU\\\[authService]
  end
  subgraph I\\\[Infraestrutura]
    ST\\\[storage · Repository localStorage] --- SEED\\\[data/seed]
    TILES\\\[(Tiles OSM/CARTO)]
    WC\\\[(Web Crypto API)]
  end
  P --> A --> D
  A --> ST
  C1 -.-> TILES
  AU -.-> WC
  ST --> SEED
```

|Camada|Pasta|Responsabilidade|Depende de|
|-|-|-|-|
|Apresentação|`src/screens`, `src/components`|Renderizar as 4 telas da referência + Alertas/Perfil; capturar intenções do usuário|Aplicação|
|Aplicação|`src/state`|Estado global, ações (`Action`), navegação, persistência automática|Domínio, Infra|
|Domínio|`src/services`|Regras: rotas seguras, ocorrências, autenticação, geometria|*(nada de React/DOM)*|
|Infraestrutura|`src/services/storage.ts`, `src/data`|localStorage versionado, seed simulado, tiles|—|

**Trade-offs assumidos**

|Decisão|Ganho|Custo / mitigação|
|-|-|-|
|Sem backend (SPA + localStorage)|Roda com 1 comando, sem custo, avaliável offline|Dados não são compartilhados entre usuários → documentado como *Won't*; interfaces de serviço já isolam a troca futura por API REST|
|Grafo viário **simulado** (malha 14×14)|Algoritmo explicável, determinístico e 100% testável|Rotas não seguem ruas reais → ADR-002 descreve a migração para OSRM/GraphHopper mantendo a função de custo|
|Reducer puro + Context (sem Redux)|Menos dependências, fácil de testar|Para muitos componentes, re-render global → aceitável no MVP (6 telas)|
|Leaflet + tiles OSM|Biblioteca leve (\~40 KB gz) e aberta|Depende de rede → *fallback* tático em CSS mantém camadas e rotas|

**Escalabilidade (roadmap):** (1) extrair `services/` para um pacote compartilhado; (2) backend Node/Fastify + PostgreSQL/PostGIS com as mesmas entidades; (3) WebSocket para o feed ao vivo; (4) roteamento sobre OSM real com a mesma função de custo.

## 2\. Modelo de dados

### 2.1 Diagrama entidade-relacionamento

```mermaid
erDiagram
  USER ||--o{ SESSION : inicia
  USER ||--o{ INCIDENT : relata
  USER }o--o{ INCIDENT : acompanha
  INCIDENT ||--|{ INCIDENT\\\_LOG : registra
  INCIDENT ||--o| RISK\\\_ZONE : "gera (temporária)"
  USER ||--|| ROUTE\\\_PREFERENCES : configura
  GRAPH\\\_NODE ||--o{ GRAPH\\\_EDGE : conecta
  ROUTE\\\_CANDIDATE }o--|{ GRAPH\\\_NODE : percorre

  USER { string id PK
         string name
         string email UK
         string passwordHash
         string salt
         datetime createdAt }
  INCIDENT { string id PK
             string code UK
             string title
             enum category
             enum severity
             enum status
             float lat
             float lng
             string locationLabel
             string description
             enum crowdEstimate
             enum trafficEstimate
             int radiusM
             datetime reportedAt
             datetime updatedAt
             int verifiedUnits
             enum source }
  INCIDENT\\\_LOG { string id PK
                 string incidentId FK
                 datetime at
                 string title
                 string detail
                 enum kind }
  RISK\\\_ZONE { string id PK
              string name
              enum level
              float lat
              float lng
              int radiusM
              int attentionRadiusM
              enum source
              int recentIncidents
              string incidentId FK }
  ROUTE\\\_PREFERENCES { float crowdSensitivity
                      float trafficSensitivity
                      enum mode }
  GRAPH\\\_EDGE { string id PK
               string from FK
               string to FK
               enum roadClass
               float lengthM
               float baseCrowd
               float baseTraffic }
```

### 2.2 Regras de integridade

1. `INCIDENT.status ∈ {active, in\\\_progress, resolved}`; transições conforme RN-04 (`ALLOWED\\\_TRANSITIONS`).
2. `INCIDENT.severity` determina `radiusM` (RN-03); `RISK\\\_ZONE.attentionRadiusM > radiusM`.
3. `INCIDENT\\\_LOG` é *append-only* (nunca editado/removido) — trilha de auditoria.
4. `USER.email` único e normalizado em minúsculas; `passwordHash = SHA-256(salt:senha)`.
5. Zonas de origem `incident` **não são persistidas**: derivam das ocorrências abertas (`incidentsToZones`), evitando inconsistência.
6. Valores de fluxo (`baseCrowd`, `baseTraffic`, sensibilidades) são normalizados em `\\\[0, 1]`.
7. Estado persistido tem `version`; versão diferente ou JSON inválido ⇒ recarrega o seed (falha segura).

### 2.3 Schema — TypeScript (fonte da verdade: `src/types/index.ts`)

```ts
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type IncidentStatus = 'active' | 'in\\\_progress' | 'resolved';
export interface Incident { id: string; code: string; title: string; category: IncidentCategory;
  severity: RiskLevel; status: IncidentStatus; location: GeoPoint; locationLabel: string;
  description: string; crowdEstimate: FlowEstimate; trafficEstimate: FlowEstimate; radiusM: number;
  reportedAt: string; updatedAt: string; verifiedUnits: number; source: 'user'|'sensor'|'seed';
  environmentNote?: string; log: IncidentLogEntry\\\[]; }
```

### 2.4 Schema — SQL equivalente (PostgreSQL + PostGIS, para a evolução com backend)

```sql
CREATE TYPE risk\\\_level AS ENUM ('low','medium','high','critical');
CREATE TYPE incident\\\_status AS ENUM ('active','in\\\_progress','resolved');
CREATE TYPE flow\\\_estimate AS ENUM ('low','medium','high');

CREATE TABLE app\\\_user (
  id UUID PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE CHECK (email = lower(email)),
  password\\\_hash CHAR(64) NOT NULL,
  salt CHAR(32) NOT NULL,
  created\\\_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE incident (
  id UUID PRIMARY KEY,
  code VARCHAR(12) NOT NULL UNIQUE,
  title VARCHAR(80) NOT NULL CHECK (char\\\_length(title) >= 5),
  category VARCHAR(20) NOT NULL,
  severity risk\\\_level NOT NULL,
  status incident\\\_status NOT NULL DEFAULT 'active',
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  location\\\_label VARCHAR(120) NOT NULL,
  description VARCHAR(500) NOT NULL CHECK (char\\\_length(description) >= 10),
  crowd\\\_estimate flow\\\_estimate NOT NULL,
  traffic\\\_estimate flow\\\_estimate NOT NULL,
  radius\\\_m INT NOT NULL CHECK (radius\\\_m > 0),
  verified\\\_units INT NOT NULL DEFAULT 0,
  source VARCHAR(10) NOT NULL,
  reported\\\_by UUID REFERENCES app\\\_user(id) ON DELETE SET NULL, -- anonimização
  reported\\\_at TIMESTAMPTZ NOT NULL,
  updated\\\_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX incident\\\_open\\\_geo ON incident USING GIST (location) WHERE status <> 'resolved';

CREATE TABLE incident\\\_log (
  id UUID PRIMARY KEY,
  incident\\\_id UUID NOT NULL REFERENCES incident(id) ON DELETE CASCADE,
  at TIMESTAMPTZ NOT NULL,
  title VARCHAR(120) NOT NULL,
  detail VARCHAR(240) NOT NULL,
  kind VARCHAR(10) NOT NULL
);

CREATE TABLE risk\\\_zone (
  id UUID PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  level risk\\\_level NOT NULL,
  center GEOGRAPHY(POINT, 4326) NOT NULL,
  radius\\\_m INT NOT NULL,
  attention\\\_radius\\\_m INT NOT NULL CHECK (attention\\\_radius\\\_m > radius\\\_m),
  description VARCHAR(300),
  recent\\\_incidents INT NOT NULL DEFAULT 0
);

CREATE TABLE incident\\\_follow (
  user\\\_id UUID REFERENCES app\\\_user(id) ON DELETE CASCADE,
  incident\\\_id UUID REFERENCES incident(id) ON DELETE CASCADE,
  PRIMARY KEY (user\\\_id, incident\\\_id)
);
```

## 3\. Diagramas UML

### 3.1 Casos de uso

```mermaid
flowchart LR
  U(\\\[👤 Usuário])
  M(\\\[👮 Moderador/Operador])
  subgraph Sistema RotaSegura
    UC1((UC01 Autenticar))
    UC2((UC02 Visualizar mapa de risco))
    UC3((UC03 Calcular rota segura))
    UC4((UC04 Registrar ocorrência))
    UC5((UC05 Consultar feed e detalhes))
    UC6((UC06 Acionar S.O.S))
    UC7((UC07 Atualizar status / confirmar))
    UC8((UC08 Configurar preferências))
    UC9((UC09 Rota evitando área))
    UC10((UC10 Acompanhar / compartilhar))
  end
  U --- UC1 \\\& UC2 \\\& UC3 \\\& UC4 \\\& UC5 \\\& UC6 \\\& UC8 \\\& UC9 \\\& UC10
  M --- UC1 \\\& UC5 \\\& UC7
  UC9 -. «extend» .-> UC3
  UC3 -. «include» .-> UC2
  UC6 -. «include» .-> UC4
```

### 3.2 Classes (domínio e serviços)

```mermaid
classDiagram
  class Incident {
    +id: string
    +code: string
    +title: string
    +category: IncidentCategory
    +severity: RiskLevel
    +status: IncidentStatus
    +location: GeoPoint
    +radiusM: number
    +verifiedUnits: number
    +log: IncidentLogEntry\\\[]
  }
  class IncidentLogEntry { +at: string; +title: string; +detail: string; +kind }
  class RiskZone { +level: RiskLevel; +center: GeoPoint; +radiusM; +attentionRadiusM; +source }
  class RoutePreferences { +crowdSensitivity: number; +trafficSensitivity: number; +mode }
  class CityGraph { +nodes: Map; +edges: GraphEdge\\\[]; +adjacency: Map }
  class GraphEdge { +lengthM; +roadClass; +baseCrowd; +baseTraffic }
  class RouteCandidate { +profiles: RouteProfile\\\[]; +points; +evaluation: RouteEvaluation; +recommended }
  class RouteEvaluation { +safetyScore; +distanceM; +etaMin; +penalties; +warnings }
  class RouteEngine {
    <<service>>
    +computeRoutes(origin, dest, ctx, profiles) RouteCandidate\\\[]
    +findPath(graph, from, to, cost) string\\\[]
    +evaluateRoute(path, ctx) RouteEvaluation
    +computeSafetyScore(metrics, prefs)
    +incidentsToZones(incidents) RiskZone\\\[]
    +avoidZoneFromIncident(incident) RiskZone
  }
  class IncidentService {
    <<service>>
    +validateIncidentInput(input, bounds) ValidationErrors
    +createIncident(input, now) Incident
    +transitionStatus(i, to, now) Incident
    +confirmIncident(i) Incident
    +filterIncidents(list, filter) Incident\\\[]
  }
  class AuthService {
    <<service>>
    +registerUser(users, input) AuthResult
    +authenticate(users, email, pwd) AuthResult
    +hashPassword(pwd, salt) string
  }
  class StorageRepository {
    <<repository>>
    +loadState() PersistedState
    +saveState(state)
    +resetToSeed(state) PersistedState
  }
  Incident "1" \\\*-- "1..\\\*" IncidentLogEntry
  Incident ..> RiskZone : gera
  CityGraph "1" \\\*-- "\\\*" GraphEdge
  RouteEngine ..> CityGraph
  RouteEngine ..> RiskZone
  RouteEngine ..> Incident
  RouteEngine ..> RoutePreferences
  RouteEngine --> RouteCandidate
  RouteCandidate \\\*-- RouteEvaluation
  IncidentService --> Incident
  StorageRepository ..> Incident
```

### 3.3 Sequência — cálculo de rota segura (UC03)

```mermaid
sequenceDiagram
  actor U as Usuário
  participant MS as MapScreen
  participant RE as routeEngine
  participant CG as cityGraph
  participant MV as MapView (Leaflet)
  U->>MS: digita "campus" e escolhe sugestão
  MS->>RE: computeRoutes(origem, destino, {graph, zonas, ocorrências, preferências, avoidZones})
  RE->>CG: nearestNode(origem) / nearestNode(destino)
  RE->>RE: computeConditionMap() — risco, pessoas e trânsito por trecho
  loop para cada perfil (segura, pessoas, trânsito, referência)
    RE->>RE: findPath() — Dijkstra com custo = L·(1 + wR·risco + wP·pessoas + wT·trânsito)
  end
  RE->>RE: deduplicar rotas iguais e evaluateRoute() → safetyScore
  RE-->>MS: RouteCandidate\\\[] (1 recomendada)
  MS->>MV: desenha rota selecionada + alternativas tracejadas
  MS-->>U: cards com score, ETA, distância, penalidades e alertas
```

### 3.4 Sequência — registro de ocorrência (UC04)

```mermaid
sequenceDiagram
  actor U as Usuário
  participant RM as ReportIncidentModal
  participant IS as incidentService
  participant R as appReducer
  participant ST as storage (localStorage)
  participant MS as MapScreen/Feed
  U->>RM: preenche e toca "Enviar ocorrência"
  RM->>IS: validateIncidentInput(form, bounds)
  alt dados inválidos
    IS-->>RM: ValidationErrors
    RM-->>U: mensagens por campo (role=alert)
  else válidos
    RM->>IS: createIncident(form)
    IS-->>RM: Incident (status ativo, raio por severidade, log inicial)
    RM->>R: dispatch(ADD\\\_INCIDENT)
    R-->>ST: useEffect → saveState()
    R-->>MS: novo estado → feed + zona temporária
    MS-->>U: toast "Ocorrência registrada. Mapa e rotas atualizados."
  end
```

### 3.5 Máquina de estados da ocorrência

```mermaid
stateDiagram-v2
  \\\[\\\*] --> Ativo: createIncident
  Ativo --> EmAndamento: equipe/operador assume
  EmAndamento --> Ativo: reagravamento
  Ativo --> Encerrado: situação controlada
  EmAndamento --> Encerrado: situação controlada
  Encerrado --> \\\[\\\*]
```

### 3.6 Componentes e implantação

```mermaid
flowchart LR
  subgraph Dispositivo do usuário — navegador
    SPA\\\[SPA RotaSegura<br/>React 19 + Vite build]
    LS\\\[(localStorage)]
    WC\\\[\\\[Web Crypto]]
    SPA --- LS
    SPA --- WC
  end
  subgraph Internet
    CDN\\\[Hospedagem estática<br/>GitHub Pages / Vercel / Netlify]
    T\\\[Tiles OpenStreetMap / CARTO]
  end
  subgraph GitHub
    REPO\\\[Repositório] --> GA\\\[GitHub Actions<br/>lint · testes · cobertura · build]
    GA --> REL\\\[Release vX.Y.Z<br/>dist.zip]
  end
  CDN -- HTTPS index.html + assets --> SPA
  SPA -- HTTPS tiles --> T
  REL -. deploy .-> CDN
```

## 4\. Protótipo de interface (fiel às 4 telas da referência VIGILANT)

O protótipo **é o próprio MVP funcional** (alta fidelidade, navegável). Mapeamento referência → implementação:

|Tela da referência|Arquivo|Elementos fiéis|Adaptações justificadas|
|-|-|-|-|
|1 · *Command Access* (Login)|`LoginScreen.tsx`|Logo VIGILANT, ícone central com brilho, campos e-mail/senha com ícones, olho para mostrar senha, “Esqueceu a senha?”, botão azul “Entrar”, divisor “OU”, “Criar Conta”, rodapé de segurança|Texto do rodapé diz a verdade técnica (“hash SHA-256 + salt”) em vez de “criptografia ponta a ponta”; botão de **acesso de demonstração** para a banca|
|2 · Mapa e Navegação|`MapScreen.tsx` + `MapView.tsx`|Header com menu, VIGILANT, chip vermelho S.O.S e busca; barra “Para onde?” com microfone; botões de camadas e localização; chips “Live Alert”/“Traffic Hazard” no mapa; painel “Live Feeds” com cards AO VIVO e “Ver todos”; navegação inferior|Painel inferior vira **comparador de rotas** quando há destino (núcleo do produto)|
|3 · Central de Emergência|`EmergencyScreen.tsx`|Card azul com botão S.O.S circular vermelho, “Emergency Assistance”, botão “+” branco, lista “Ocorrências” com ícone, distância/local, status (URGENTE/EM ANDAMENTO/ENCERRADO) e tempo, indicador LIVE FEED|Filtros por status e busca (RF-06); S.O.S com **confirmação** e 190/192/193 (ética)|
|4 · Detalhes da Ocorrência Viva|`IncidentDetailScreen.tsx`|Voltar/VIGILANT/compartilhar, área de vídeo com “LIVE FEED” e “CAM-xxx”, título + “HIGH PRIORITY”, setor, *time elapsed* e *verified units*, dois botões de ação, botão vermelho “REQUEST S.O.S”, mini-mapa com precisão, card *Environment / Air Quality Risk*, *Incident Log*|“Go there” virou **“Rota evitando área”** (o propósito é evitar o perigo); “Join feed” virou **“Acompanhar”**; vídeo é placeholder rotulado “(SIMULADO)”|

Paleta (Tailwind `@theme`): fundo `#0b0d12`, painel `#15181f`, borda `#262a33`, azul `#2f6bff`, alerta `#ff3b3b`, atenção `#f5a524`, seguro `#3ddc97`. Heurísticas de Nielsen aplicadas: visibilidade do status (toasts, badges), prevenção de erros (confirmação de S.O.S e de restauração), reconhecimento em vez de memorização (sugestões de destino), consistência (mesma navegação inferior em todas as telas).

