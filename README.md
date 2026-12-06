# &#x20;RotaSegura / VIGILANT-BR

**Navegação por rotas seguras** que evita zonas de risco, áreas conflagradas, aglomerações e trânsito — unindo a dinâmica colaborativa de alertas (estilo *Onde Tem Tiroteio*) à navegação por mapa (estilo *Waze*), com estética tática dark mode.

Projeto Integrador — Ciclo 2 · Engenharia de Software · Ciência da Computação · **CEUB** · Turma B · 2026/2 · **Opção B (projeto pessoal)**

[!\[CI](https://github.com/OWNER/rotasegura/actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)
!\[Testes](https://img.shields.io/badge/testes-124%20passando-3ddc97) !\[Cobertura](https://img.shields.io/badge/cobertura-\~97%25-3ddc97) !\[Versão](https://img.shields.io/badge/vers%C3%A3o-1.0.0-2f6bff)

>  \\\*\\\*Simulação acadêmica.\\\*\\\* Todos os dados (zonas, ocorrências, setores, vias) são \\\*\\\*fictícios e anonimizados\\\*\\\*; as coordenadas apenas posicionam a demonstração sobre um mapa base e não representam a situação real de nenhum bairro. O RotaSegura apoia a decisão de rota e \\\*\\\*não substitui os canais oficiais: 190 (Polícia), 192 (SAMU), 193 (Bombeiros).\\\*\\\*

|Acesso|Mapa + feed|Rotas seguras|Central|Ocorrência viva|
|-|-|-|-|-|
|!\[Login](docs/img/01-login.png)|!\[Mapa](docs/img/02-mapa-feed.png)|!\[Rotas](docs/img/03-mapa-rotas.png)|!\[Central](docs/img/04-central.png)|!\[Detalhe](docs/img/05-detalhe.png)|

*(Capturas feitas sem acesso aos tiles do mapa: o app mostra o modo offline com a malha tática; com internet, o mapa base escuro do OpenStreetMap/CARTO aparece por baixo das mesmas camadas.)*

## &#x20;Funcionalidades

* **Rotas seguras explicáveis** — até 4 rotas candidatas (*Mais segura*, *Menor fluxo de pessoas*, *Evitar trânsito*, *Mais rápida (referência)*) com **safetyScore 0–100**, ETA, distância, penalidades e alertas; a recomendada é destacada.
* **Camadas de risco** — zonas históricas (raio de perigo + anel de atenção) e **zonas temporárias** geradas por ocorrências ativas; ocorrências de aglomeração e trânsito alteram o fluxo dos trechos próximos.
* **Ocorrências colaborativas** — registro validado (local, categoria, severidade, fluxo de pessoas/trânsito), feed ao vivo com filtros *Urgente / Em andamento / Encerrado*, detalhes com linha do tempo, confirmação, mudança de status, acompanhar e compartilhar.
* **Rota evitando área** a partir de qualquer ocorrência.
* **S.O.S** com confirmação e atalhos `tel:` 190/192/193.
* **Preferências** — sensibilidade a pessoas e trânsito, modo a pé/carro.
* **Funciona offline** (mapa base em *fallback*), dados persistidos no navegador com **Restaurar dados padrão**.

## &#x20;Como rodar (1 comando)

Pré-requisito: **Node.js 22** (mín. 20). Nenhum segredo/chave é necessário.

```bash
npm ci \\\&\\\& npm run dev        # abre em http://localhost:5173
```

Entre com **“Acesso de demonstração”** ou crie uma conta local. Variáveis opcionais em [`.env.example`](.env.example) (copie para `.env.local`).

|Script|O que faz|
|-|-|
|`npm run dev`|Servidor de desenvolvimento|
|`npm run build` / `npm run preview`|Build de produção (`dist/`) e pré-visualização|
|`npm run lint` · `npm run typecheck`|ESLint · TypeScript strict|
|`npm test` · `npm run test:coverage`|124 testes · cobertura (HTML em `coverage/`)|
|`npm run ci`|Pipeline completo local (= GitHub Actions)|

## &#x20;Como a rota segura é calculada

A cidade de demonstração é um **grafo viário simulado** (malha 14×14, 425 trechos com vias arteriais e polos de pessoas). Para cada perfil, o **Dijkstra** minimiza `comprimento × (1 + wRisco·risco + wPessoas·pessoas + wTrânsito·trânsito)`. Todas as rotas são então avaliadas com a mesma fórmula:

```
safetyScore = 100 − 60·(0,6·risco médio + 0,4·risco máximo) − 20·pessoas·preferência − 20·trânsito·preferência
```

Detalhes, alternativas e trade-offs: [ADR-002](docs/adr/ADR-002-algoritmo-rotas-seguras.md) · código: [`src/services/routeEngine.ts`](src/services/routeEngine.ts).

## &#x20;Arquitetura resumida

SPA **React 19 + TypeScript + Vite + Tailwind CSS 4 + Leaflet**, em camadas: **Apresentação** (`src/screens`, `src/components`) → **Aplicação** (`src/state`, reducer puro) → **Domínio** (`src/services`, funções puras 100% testadas) → **Infraestrutura** (`localStorage` versionado, seed). Ver [docs/03](docs/03-projeto-arquitetura-uml-dados.md) e [ADR-001](docs/adr/ADR-001-arquitetura-e-stack.md).

```
├── src/
│   ├── types/            # modelo de domínio (TypeScript)
│   ├── data/seed.ts      # cenário fictício (zonas, ocorrências, destinos, cidade)
│   ├── services/         # routeEngine, cityGraph, geo, incidentService, authService, storage
│   ├── state/            # appReducer (puro) + AppContext
│   ├── components/       # MapView (Leaflet), AppShell, modais, UI
│   ├── screens/          # Login, Mapa, Central, Detalhe, Alertas, Perfil
│   └── styles/           # tema VIGILANT (Tailwind @theme)
├── tests/                # unit/ (7) + integration/ (4)
├── docs/                 # documentação do Projeto Integrador (abaixo)
├── scripts/              # git-history.sh, generate-bpmn.py
└── .github/              # CI, release, templates de issue e PR
```

## &#x20;Documentação (mapa para a banca)

|Critério CEUB|Documento|
|-|-|
|1 · Jornada evidenciada|[01-jornada-e-rastreabilidade.md](docs/01-jornada-e-rastreabilidade.md) — U1–U7, linha do tempo (Ficha 1), matriz de rastreabilidade (Ficha 3)|
|2 · Processo e requisitos|[02-processo-bpmn-e-requisitos.md](docs/02-processo-bpmn-e-requisitos.md) + [BPMN 2.0 XML](docs/bpmn/processo-ocorrencia-rota-segura.bpmn) — modelo de desenvolvimento, histórias com Gherkin, MoSCoW|
|3 · Projeto do sistema|[03-projeto-arquitetura-uml-dados.md](docs/03-projeto-arquitetura-uml-dados.md) — arquitetura, ER + SQL, UML, protótipo|
|4 · Ambiente e versionamento|Este README · [git-workflow.md](docs/git-workflow.md) · [`scripts/git-history.sh`](scripts/git-history.sh)|
|5 · Qualidade e testes|[04-qualidade-testes-e-defeitos.md](docs/04-qualidade-testes-e-defeitos.md) · [defects-and-issues.md](docs/defects-and-issues.md) · [ci.yml](.github/workflows/ci.yml)|
|6 · Gerenciamento|[Plano A01–A12](docs/management/plano-simplificado-A01-A12.md) ([CSV](docs/management/plano-simplificado-A01-A12.csv) · [XLSX](docs/management/plano-simplificado-A01-A12.xlsx)) · [Kanban](docs/management/kanban.md)|
|7 · Sustentação|[05-sustentacao-handover-e-fichas.md](docs/05-sustentacao-handover-e-fichas.md) · [ADRs](docs/adr/) · [handover-runbook.md](docs/handover-runbook.md) · [fichas-dinamicas.md](docs/fichas-dinamicas.md) · [CHANGELOG](CHANGELOG.md)|
|8 · Apresentação e defesa|[06-guia-defesa-e-referencias.md](docs/06-guia-defesa-e-referencias.md)|

## &#x20;Release

Versão atual **v1.0.2** ([CHANGELOG](CHANGELOG.md)). Publicação: `git tag -a v1.0.2 -m "..." \\\&\\\& git push origin v1.0.0` → o workflow [`release.yml`](.github/workflows/release.yml) roda o pipeline e cria a GitHub Release com o build zipado. Passo a passo em [git-workflow.md §5](docs/git-workflow.md).

## &#x20;Ética, privacidade e licença

Dados fictícios, relatos anônimos e orientação a não expor pessoas (LGPD, ADR-003). Mapa base © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) © CARTO. Código sob licença [MIT](LICENSE).

