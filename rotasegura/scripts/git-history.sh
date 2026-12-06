#!/usr/bin/env bash
# Organiza a importação do RotaSegura em um histórico Git semântico:
# main ← develop ← branches feat/docs/test/chore, merges --no-ff e tag v1.0.0.
# As datas são as do momento da execução (nenhuma data é alterada).
#
# Uso:
#   bash scripts/git-history.sh                 # somente local
#   bash scripts/git-history.sh --github <URL>  # envia e cria PRs reais (requer gh autenticado e repo vazio)
#   bash scripts/git-history.sh --force         # apaga um .git existente antes (cuidado!)
set -euo pipefail

cd "$(dirname "$0")/.."
GITHUB_URL=""
FORCE=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --github) GITHUB_URL="${2:?informe a URL do repositório}"; shift 2 ;;
    --force) FORCE=1; shift ;;
    -h|--help) sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Opção desconhecida: $1" >&2; exit 1 ;;
  esac
done

if [[ -d .git ]]; then
  if [[ $FORCE -eq 1 ]]; then rm -rf .git; else
    echo "Já existe um repositório .git aqui. Use --force para recriar o histórico." >&2; exit 1
  fi
fi
if ! git config user.name >/dev/null || ! git config user.email >/dev/null; then
  echo 'Configure antes: git config --global user.name "Seu Nome" && git config --global user.email "voce@exemplo.com"' >&2
  exit 1
fi
if [[ -n "$GITHUB_URL" ]] && ! command -v gh >/dev/null; then
  echo "Modo --github requer o GitHub CLI (gh) autenticado: gh auth login" >&2; exit 1
fi

PR_N=0
git init -q -b main
[[ -n "$GITHUB_URL" ]] && git remote add origin "$GITHUB_URL"

commit() { # commit "<mensagem>" caminhos...
  local msg="$1"; shift
  git add -- "$@"
  if git diff --cached --quiet; then echo "  (nada a commitar para: $msg)"; return; fi
  git commit -q -m "$msg"
  echo "  ✔ $msg"
}

start_branch() { git switch -q develop; git switch -q -c "$1"; echo "→ branch $1"; }

finish_branch() { # finish_branch <branch> "<título do PR>" "<corpo>"
  local branch="$1" title="$2" body="$3"
  PR_N=$((PR_N + 1))
  if [[ -n "$GITHUB_URL" ]]; then
    git push -q -u origin "$branch"
    gh pr create --base develop --head "$branch" --title "$title" --body "$body"
    gh pr merge "$branch" --merge
    git switch -q develop && git pull -q origin develop
  else
    git switch -q develop
    git merge -q --no-ff "$branch" -m "merge: integra $branch em develop — $title" -m "$body"
  fi
  echo "  ⇢ integrado em develop ($title)"
}

echo "== main: commit inicial"
commit "chore: inicializa repositório com gitignore, nvmrc, licença e env de exemplo" .gitignore .nvmrc .env.example LICENSE
git switch -q -c develop
if [[ -n "$GITHUB_URL" ]]; then git push -q -u origin main; git push -q -u origin develop; fi

start_branch docs/iteracao-1
commit "docs(processo): modela processo BPMN 2.0 e gerador reprodutível" docs/bpmn scripts/generate-bpmn.py
commit "docs(requisitos): histórias com Gherkin, RF/RNF e backlog MoSCoW" docs/02-processo-bpmn-e-requisitos.md
commit "docs(projeto): arquitetura em camadas, modelo de dados, UML e protótipo" docs/03-projeto-arquitetura-uml-dados.md
commit "docs(gestao): plano simplificado A01–A12 (md/csv/xlsx) e quadro Kanban" docs/management
commit "docs(jornada): linha do tempo U1–U7 e matriz de rastreabilidade" docs/01-jornada-e-rastreabilidade.md
finish_branch docs/iteracao-1 "docs: artefatos da Iteração 1 (processo, requisitos, projeto, gestão)" "Critérios 1, 2, 3 e 6."

start_branch chore/setup
commit "chore: configura Vite, React 19, TypeScript strict e Tailwind CSS" package.json package-lock.json tsconfig.json tsconfig.app.json tsconfig.node.json vite.config.ts index.html public
commit "chore(lint): configura ESLint com typescript-eslint e react-hooks" eslint.config.js
commit "ci: pipeline de lint, tipos, testes com cobertura, build e release" .github
commit "test: configura Vitest, jsdom e Testing Library" tests/setup.ts
finish_branch chore/setup "chore: ambiente reproduzível e CI" "RNF-06, RNF-08."

start_branch feat/motor-rotas
commit "feat(dominio): define tipos de domínio (ocorrência, zona, preferências)" src/types
commit "feat(geo): utilitários geodésicos e PRNG determinístico" src/services/geo.ts src/services/random.ts
commit "feat(grafo): malha viária simulada com vias arteriais e polos de pessoas" src/services/cityGraph.ts
commit "feat(rotas): Dijkstra multiperfil, safetyScore explicável e evitar área" src/services/routeEngine.ts
commit "feat(seed): cenário fictício com zonas, ocorrências e destinos" src/data
commit "test(rotas): cobre geometria, grafo, fórmula, desvios, pessoas e trânsito" tests/helpers.ts tests/unit/geo.test.ts tests/unit/cityGraph.test.ts tests/unit/routeEngine.test.ts
finish_branch feat/motor-rotas "feat: motor de rotas seguras (US-04, US-10, US-11)" "RF-04, RF-10, RF-11 · ADR-002."

start_branch feat/ocorrencias
commit "feat(ocorrencias): validação, criação, máquina de estados e filtros" src/services/incidentService.ts
commit "feat(auth): cadastro e login com SHA-256 + salt e sessão demo" src/services/authService.ts
commit "feat(storage): repositório localStorage versionado com seed e restauração" src/services/storage.ts
commit "feat(estado): reducer puro com navegação protegida" src/state/appReducer.ts
commit "test(servicos): ocorrências, autenticação, persistência e reducer" tests/unit/incidentService.test.ts tests/unit/authService.test.ts tests/unit/storage.test.ts tests/unit/appReducer.test.ts
finish_branch feat/ocorrencias "feat: ocorrências, autenticação e persistência (US-01, US-05, US-08, US-14)" "RF-01, RF-05, RF-08, RF-14, RF-15 · ADR-003."

start_branch feat/telas-login-mapa
commit "feat(ui): tema VIGILANT, ícones e componentes base" src/styles src/components/Icons.tsx src/components/ui.tsx src/components/theme.ts
commit "feat(ui): shell com header S.O.S e navegação inferior" src/components/AppShell.tsx src/components/SosModal.tsx src/state/AppContext.tsx
commit "feat(login): tela Command Access com cadastro e acesso demo" src/screens/LoginScreen.tsx
commit "feat(mapa): mapa Leaflet com camadas de risco, busca e comparador de rotas" src/components/MapView.tsx src/screens/MapScreen.tsx
commit "feat(app): roteamento de telas e toasts" src/App.tsx src/main.tsx
finish_branch feat/telas-login-mapa "feat: telas de acesso e navegação segura (US-01, US-02, US-03, US-09)" "Telas 1 e 2 da referência."

start_branch feat/central-ocorrencias
commit "feat(central): central de emergência com feed, filtros e registro" src/components/ReportIncidentModal.tsx src/screens/EmergencyScreen.tsx
commit "feat(detalhe): detalhes da ocorrência viva com linha do tempo e ações" src/screens/IncidentDetailScreen.tsx
commit "feat(alertas): zonas de risco e ocorrências acompanhadas" src/screens/AlertsScreen.tsx
commit "feat(perfil): preferências de rota e restauração de dados" src/screens/ProfileScreen.tsx
finish_branch feat/central-ocorrencias "feat: central, detalhes, alertas e perfil (US-05..US-14)" "Telas 3 e 4 da referência."

start_branch test/integracao
commit "test(integracao): fluxos de login, mapa, central, S.O.S e recálculo de rota" tests/integration
finish_branch test/integracao "test: suíte de integração de UI e serviços" "RNF-02, RNF-09 · DEF-002, DEF-003."

start_branch docs/sustentacao
commit "docs(adr): ADR-001 a ADR-003 e modelo" docs/adr
commit "docs(qualidade): estratégia de testes e registro de defeitos" docs/04-qualidade-testes-e-defeitos.md docs/defects-and-issues.md
commit "docs(sustentacao): roteiro de retomada, aceite, lições e fichas 1–10" docs/05-sustentacao-handover-e-fichas.md docs/handover-runbook.md docs/fichas-dinamicas.md
commit "docs(defesa): guia de defesa individual com autores e obras" docs/06-guia-defesa-e-referencias.md docs/guia-defesa-e-referencias.md
commit "docs: fluxo Git, script de histórico, README, CHANGELOG e contribuição" docs/git-workflow.md scripts/git-history.sh README.md CHANGELOG.md CONTRIBUTING.md
[[ -d docs/img ]] && commit "docs: capturas de tela do MVP" docs/img
finish_branch docs/sustentacao "docs: sustentação, encerramento e defesa" "Critérios 7 e 8."

# Qualquer arquivo remanescente (não deveria haver)
git switch -q develop
git add -A
git diff --cached --quiet || git commit -q -m "chore: inclui arquivos remanescentes"

echo "== release"
if [[ -n "$GITHUB_URL" ]]; then
  git push -q origin develop
  gh pr create --base main --head develop --title "release: v1.0.0" --body "Release do MVP do Projeto Integrador. Ver CHANGELOG.md."
  gh pr merge develop --merge
  git switch -q main && git pull -q origin main
else
  git switch -q main
  git merge -q --no-ff develop -m "release: v1.0.0 — MVP RotaSegura / VIGILANT-BR"
fi
git tag -a v1.0.0 -m "RotaSegura v1.0.0 — MVP do Projeto Integrador (CEUB 2026/2)"
[[ -n "$GITHUB_URL" ]] && git push -q origin v1.0.0

echo
git log --oneline --graph --decorate --all | head -60
echo
echo "Histórico criado: $(git rev-list --count HEAD) commits, $PR_N integrações de branch, tag v1.0.0."
