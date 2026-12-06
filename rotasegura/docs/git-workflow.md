# Fluxo Git \& GitHub — branches, commits semânticos, PRs e release

> Critério 4 — \*histórico de commits, branches e pull requests\*. Baseado em Git Flow simplificado (Driessen, 2010), \*\*Conventional Commits 1.0.0\*\* e Chacon \& Straub, \*Pro Git\* (2014).

## 1\. Estratégia de branches

```mermaid
gitGraph
  commit id: "chore: inicializa repositório"
  branch develop
  checkout develop
  branch docs/iteracao-1
  commit id: "docs: BPMN e requisitos"
  commit id: "docs: arquitetura e UML"
  commit id: "docs: plano A01–A12"
  checkout develop
  merge docs/iteracao-1
  branch chore/setup
  commit id: "chore: Vite, TS, lint, CI"
  checkout develop
  merge chore/setup
  branch feat/motor-rotas
  commit id: "feat: grafo e motor de rotas"
  commit id: "test: motor de rotas"
  checkout develop
  merge feat/motor-rotas
  branch feat/ocorrencias
  commit id: "feat: ocorrências, auth, storage"
  commit id: "test: serviços"
  checkout develop
  merge feat/ocorrencias
  branch feat/telas-login-mapa
  commit id: "feat: login e mapa"
  checkout develop
  merge feat/telas-login-mapa
  branch feat/central-ocorrencias
  commit id: "feat: central e detalhes"
  checkout develop
  merge feat/central-ocorrencias
  branch test/integracao
  commit id: "test: fluxos de integração"
  checkout develop
  merge test/integracao
  branch docs/sustentacao
  commit id: "docs: ADRs, handover, defesa"
  checkout develop
  merge docs/sustentacao
  checkout main
  merge develop tag: "v1.0.0"
```

|Branch|Papel|Regras|
|-|-|-|
|`main`|Código liberado; cada merge = release com tag `vX.Y.Z`|Protegida: só via PR de `develop` com CI verde|
|`develop`|Integração contínua do próximo incremento|Protegida: só via PR com CI verde|
|`feat/<assunto>`|Nova funcionalidade (história)|Sai de `develop`, volta por PR|
|`fix/<assunto>`|Correção de defeito|Referencia `DEF-xxx`/issue|
|`docs/…`, `test/…`, `chore/…`|Documentação, testes, infraestrutura|Idem|

## 2\. Conventional Commits

```
<tipo>(<escopo opcional>): <descrição no imperativo, minúscula>

\[corpo: o porquê]
\[rodapé: closes #12, BREAKING CHANGE: …]
```

Tipos: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`, `perf`, `ci`, `style`. Exemplos reais deste repositório: `feat(rotas): implementa Dijkstra multiperfil e safetyScore`, `test(integracao): cobre registro de ocorrência e S.O.S`, `docs(adr): registra ADR-002 do algoritmo de rotas`.

## 3\. Pull Requests

1. Título no padrão Conventional Commits; descrição pelo template (`.github/pull\_request\_template.md`) com rastreabilidade (US/RF/issue).
2. CI obrigatório (lint, tipos, testes com cobertura, build).
3. Merge com **merge commit** (`--no-ff`) para preservar a história do branch na linha do tempo.
4. Configurar em *Settings → Branches*: proteção de `main` e `develop` exigindo o check **“Lint · Testes · Cobertura · Build”**.

## 4\. Script reprodutível do histórico — `scripts/git-history.sh`

O repositório entregue já contém o código final. O script **organiza a importação inicial** em commits semânticos por módulo, em branches `feat/…`, `docs/…`, `test/…` integrados em `develop` com merge `--no-ff` e liberados em `main` com a tag `v1.0.0` — a mesma estrutura do diagrama acima. **As datas dos commits são as do momento da execução** (o script não altera datas).

```bash
# Modo local (sem rede): cria .git com branches, merges e tag
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"
bash scripts/git-history.sh

# Modo GitHub (PRs reais): crie um repositório VAZIO no GitHub e autentique o gh
gh auth login
bash scripts/git-history.sh --github https://github.com/<usuario>/rotasegura.git
```

No modo `--github`, cada branch é enviado, um **Pull Request real** é aberto para `develop` e mesclado (o CI roda em cada um); ao fim, abre o PR `develop → main`, mescla, cria a tag e a envia (o que dispara a release).

## 5\. Publicar a release no GitHub

```bash
git switch main \&\& git pull
npm run ci                                   # garantia local
git tag -a v1.0.0 -m "RotaSegura v1.0.0 — MVP do Projeto Integrador"
git push origin v1.0.0                       # dispara .github/workflows/release.yml
```

O workflow `release.yml` roda o pipeline, empacota `dist/` em `rotasegura-v1.0.0.zip` e cria a **GitHub Release** usando o `CHANGELOG.md` como notas. Alternativa manual: *Releases → Draft a new release → tag v1.0.0*, anexando o zip de `npm run build`.

## 6\. Comandos úteis para a defesa

```bash
git log --oneline --graph --all --decorate   # mostra branches, merges e tag
git log --pretty='%h %s' | grep -E '^(\\w+) (feat|fix|docs|test|chore)'   # commits semânticos
git show v1.0.0 --stat                        # o que entrou na release
```

