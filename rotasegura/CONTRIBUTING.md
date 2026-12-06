# Como contribuir

1. Leia o [roteiro de retomada](docs/handover-runbook.md) e o [fluxo Git](docs/git-workflow.md).
2. Abra/pegue uma issue (história ou defeito) e mova o cartão no [Kanban](docs/management/kanban.md).
3. `git switch develop \\\&\\\& git switch -c feat/<assunto>`; commits em [Conventional Commits](https://www.conventionalcommits.org).
4. Regra de negócio em `src/services/` com teste unitário; telas apenas chamam serviços.
5. `npm run ci` precisa passar (lint, tipos, testes com cobertura ≥ 85%, build).
6. Abra PR para `develop` usando o template. Decisão de arquitetura → novo ADR em `docs/adr/`.
7. Dados sempre **fictícios**; nunca inclua nomes, fotos ou locais reais associados a crimes.

