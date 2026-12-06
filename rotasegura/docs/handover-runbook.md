# Roteiro de Retomada (Handover / Runbook)

> Para que \*\*outra pessoa assuma o RotaSegura sem atrito\*\* (Ficha 8). Tempo estimado para estar produtivo: \*\*30 minutos\*\*.

## 1\. Pré-requisitos

|Item|Versão|Verificação|
|-|-|-|
|Node.js|22 LTS (mín. 20) — ver `.nvmrc`|`node -v`|
|npm|≥ 10|`npm -v`|
|Git|≥ 2.40|`git --version`|
|Navegador|Chrome/Edge/Firefox recentes|—|
|(Opcional) GitHub CLI|≥ 2.40|`gh --version`|

## 2\. Subir o ambiente (1 comando após clonar)

```bash
git clone <url-do-repositorio> rotasegura \&\& cd rotasegura
nvm use            # opcional, usa Node 22 do .nvmrc
npm ci \&\& npm run dev   # http://localhost:5173
```

Entre com **“Acesso de demonstração”**. Não há segredos: `.env.example` documenta variáveis opcionais (copie para `.env.local` se quiser mudar o provedor de tiles).

## 3\. Comandos do dia a dia

|Objetivo|Comando|
|-|-|
|Desenvolvimento com recarga|`npm run dev`|
|Lint|`npm run lint`|
|Tipos|`npm run typecheck`|
|Testes (rápido)|`npm test`|
|Testes em modo watch|`npm run test:watch`|
|Cobertura (HTML em `coverage/index.html`)|`npm run test:coverage`|
|Pipeline completo local (= CI)|`npm run ci`|
|Build de produção / pré-visualização|`npm run build \&\& npm run preview`|
|Regerar BPMN|`python3 scripts/generate-bpmn.py`|

## 4\. Mapa do código (onde mexer)

|Quero mudar…|Arquivo|
|-|-|
|Pesos dos perfis de rota ou fórmula do safetyScore|`src/services/routeEngine.ts` (`PROFILE\_WEIGHTS`, `SCORE\_WEIGHTS`, `computeSafetyScore`) + ADR novo|
|Tamanho/forma da cidade simulada|`src/data/seed.ts` (`CITY\_CONFIG`) e `src/services/cityGraph.ts`|
|Zonas, ocorrências, destinos de demonstração|`src/data/seed.ts`|
|Regras de ocorrência (validação, estados, raios)|`src/services/incidentService.ts`|
|Login/cadastro|`src/services/authService.ts`, `src/screens/LoginScreen.tsx`|
|Persistência / migração de schema|`src/services/storage.ts` (`SCHEMA\_VERSION`)|
|Ações e estado global|`src/state/appReducer.ts`|
|Telas|`src/screens/\*.tsx`; componentes em `src/components/`|
|Cores do tema|`src/styles/index.css` (`@theme`) e `src/components/theme.ts`|

**Regra de ouro:** regra de negócio vai em `src/services/` (função pura + teste unitário); a tela só chama o serviço.

## 5\. Operação e problemas comuns

|Sintoma|Causa provável|Solução|
|-|-|-|
|Mapa cinza com aviso “Mapa base offline”|Sem internet ou provedor de tiles bloqueado|Esperado: rotas e zonas continuam. Troque `VITE\_TILE\_URL` (ex.: `https://tile.openstreetmap.org/{z}/{x}/{y}.png`)|
|Dados “estranhos” após testes manuais|Estado salvo no `localStorage`|Perfil → **Restaurar dados padrão** ou DevTools → Application → Local Storage → apagar `rotasegura:state:v1`|
|`npm ci` falha|Node antigo ou lockfile alterado|`nvm use 22`; não edite `package-lock.json` à mão|
|CI vermelho por cobertura|Código novo sem teste|Rode `npm run test:coverage` e veja `coverage/index.html`|
|Teste de UI quebra ao mexer no mapa|Leaflet não roda no jsdom|Testes usam `tests/integration/MapViewMock.tsx`; atualize o mock se mudar as props de `MapView`|

## 6\. Processo de mudança

1. Crie/pegue uma issue (história ou defeito) e mova o cartão no Kanban.
2. `git switch develop \&\& git pull \&\& git switch -c feat/<assunto>`.
3. Commits no padrão Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `refactor:`).
4. `npm run ci` verde → PR para `develop` usando o template → revisão → merge.
5. Decisão arquitetural? Escreva `docs/adr/ADR-00X-\*.md` a partir de `ADR-000-modelo.md`.
6. Release: veja [git-workflow.md §5](git-workflow.md).

## 7\. Implantação (opcional)

O build é estático (`dist/`). Publicar em **GitHub Pages**: *Settings → Pages → GitHub Actions* e adicionar um job `actions/deploy-pages` após o build, ou arrastar `dist/` para Netlify/Vercel. `base: './'` no `vite.config.ts` permite servir em subpasta.

## 8\. Contatos e acessos

|Papel|Pessoa|Acesso necessário|
|-|-|-|
|Mantenedor atual|Arthur|Admin do repositório|
|Avaliador|Prof. Uender Amaral|Leitura do repositório|
|Novo mantenedor|\_\_\_\_\_\_\_\_|Ser adicionado como *collaborator* (Write)|

## 9\. Débitos técnicos conhecidos (prioridade sugerida)

1. DEF-006 — grafo derivado do OSM real (OSRM/GraphHopper) mantendo `edgeCost`.
2. DEF-008 — PBKDF2/Argon2 para senhas; DEF-007 — expiração de sessão.
3. Backend (schema SQL em docs/03 §2.4) + WebSocket para o feed ao vivo.
4. Testes E2E com Playwright cobrindo o Leaflet real.

