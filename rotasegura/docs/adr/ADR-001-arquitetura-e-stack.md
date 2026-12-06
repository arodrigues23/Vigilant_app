# ADR-001 — Arquitetura em camadas e stack React + TypeScript + Vite + Tailwind + Leaflet + Vitest

* **Status:** Aceito
* **Data:** 2026-10-28 (Iteração 1)
* **Decisores:** Arthur (arquitetura/desenvolvimento)
* **Rastreabilidade:** RNF-01, RNF-06, RNF-08 · Critérios 3 e 4

## Contexto

O MVP precisa: (a) parecer um app nativo mobile com tema escuro tático (4 telas de referência VIGILANT); (b) ter mapa interativo real; (c) rodar em qualquer máquina com **um comando** e sem segredos; (d) ter **testes automatizados** rodando em CI; (e) caber em um ciclo acadêmico de \~10 semanas com uma pessoa desenvolvendo.

## Decisão

1. **SPA** em **React 19 + TypeScript (strict)** empacotada pelo **Vite**, estilizada com **Tailwind CSS 4**.
2. **Leaflet 1.9 + react-leaflet 5** para o mapa, com tiles **OpenStreetMap/CARTO Dark** configuráveis por `VITE\_TILE\_URL`.
3. **Arquitetura em camadas** (Apresentação → Aplicação → Domínio → Infraestrutura) com o **domínio em funções puras** (`src/services`), sem dependência de React/DOM.
4. Estado com **`useReducer` + Context** e um **reducer puro** (`appReducer.ts`).
5. Testes com **Vitest + Testing Library + jsdom**, cobertura **v8**, lint com **ESLint 10 + typescript-eslint**; CI no **GitHub Actions**.

## Alternativas consideradas

|Alternativa|Prós|Contras|Veredito|
|-|-|-|-|
|Python (Flask/Django) + templates|Familiar em sala; pytest|Mapa interativo e UX “app nativo” exigiriam JS de qualquer forma; dois ambientes|Rejeitada|
|Flutter / React Native|App nativo de verdade|Build mobile pesado para a banca reproduzir; testes de UI mais lentos|Rejeitada (roadmap)|
|Next.js|SSR, rotas|Servidor desnecessário; mais conceitos|Rejeitada|
|Mapbox GL / Google Maps|Visual rico|Exigem **chave de API** (segredo) e conta de cobrança|Rejeitada (RNF-03/08)|
|Redux Toolkit|Ferramentas de devtools|Dependência extra para 6 telas|Rejeitada|
|Jest|Popular|Configuração TS/ESM extra; Vitest reutiliza o `vite.config.ts`|Rejeitada|

## Consequências

* &#x20;`npm ci \&\& npm run dev` sobe o app; `npm run ci` reproduz o pipeline localmente.
* &#x20;Domínio puro → 100% das linhas de `services/` cobertas por testes rápidos (< 1 s).
* &#x20;Bundle de produção \~90 KB gz (app) + \~46 KB gz (mapa, carregado sob demanda com `React.lazy`).
* &#x20;Sem backend: dados ficam no dispositivo (ver ADR-003).
* &#x20;Leaflet não roda no jsdom → nos testes de integração o `MapView` é substituído por um *mock* que expõe as props; o Leaflet é validado manualmente (roteiro em `docs/04`).
* &#x20;Reversão: as interfaces de `services/` permitem trocar a UI (ex.: React Native) reaproveitando o domínio.

**Referências:** Martin, *Arquitetura Limpa* (2019); Fowler, *Patterns of Enterprise Application Architecture* (2002) — *Service Layer*; Sommerville, *Engenharia de Software*, cap. 6 (Projeto de arquitetura).

