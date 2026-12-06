# ADR-003 — Modelo de dados, persistência local versionada e dados 100% simulados

* **Status:** Aceito
* **Data:** 2026-10-30
* **Decisores:** Arthur
* **Rastreabilidade:** RF-14, RF-15, RNF-03, RNF-04, RNF-05, RNF-09 · `src/services/storage.ts`, `src/data/seed.ts`, `src/services/authService.ts`

## Contexto

Um app sobre violência urbana lida com **informação sensível**: rotular bairros reais como “dominados pelo tráfico” estigmatiza comunidades; expor relatores ou suspeitos viola a LGPD (Lei 13.709/2018) e pode colocar pessoas em risco. Além disso, o MVP precisa de dados ricos para demonstração e testes, sem backend.

## Decisão

1. **Dados 100% fictícios e anonimizados**: setores, vias e zonas com nomes inventados (“Setor 7-B”, “Quadra Fictícia 12”); coordenadas só posicionam a demo sobre um mapa base e **não representam a realidade** de nenhum bairro.
2. **Aviso permanente** (`SIMULATION\_NOTICE`) nas telas de login, mapa, detalhes e perfil: simulação acadêmica; não substitui 190/192/193.
3. Relatos **anônimos** (o modelo não liga ocorrência a usuário); o formulário orienta a **não incluir nomes/fotos**; o vídeo é placeholder “(SIMULADO)”.
4. **Persistência** no `localStorage` em uma única chave versionada (`rotasegura:state:v1`) via **Repository** (`loadState/saveState/resetToSeed`). JSON inválido, versão diferente ou storage indisponível ⇒ **falha segura** para o seed.
5. **Seed** com 7 zonas (2 críticas, 2 altas, 2 médias, 1 baixa) e 8 ocorrências (4 urgentes, 2 em andamento, 2 encerradas) com horários **relativos** ao momento do carregamento.
6. **Senhas**: SHA-256 com salt aleatório de 128 bits (Web Crypto). Mensagem de erro genérica no login.
7. Zonas temporárias **derivadas** em tempo de execução (não persistidas) para nunca divergirem das ocorrências.

## Alternativas consideradas

|Alternativa|Por que não|
|-|-|
|Dados reais de segurança pública|Licenciamento, desatualização e risco de estigmatização; fora do escopo acadêmico|
|IndexedDB|API mais complexa; volume do MVP (< 100 KB) não justifica|
|Backend + banco|Custo e complexidade de implantação para a banca reproduzir (fica no roadmap com o schema SQL de `docs/03`)|
|bcrypt/Argon2 no navegador|Dependência WASM pesada; como não há servidor, o ganho real é limitado — registrado como débito técnico (DEF-008)|

## Consequências

* &#x20;Demo rica e reproduzível; “Restaurar dados padrão” devolve o cenário (preservando conta/sessão).
* &#x20;Testes não dependem de rede nem de horário (seed recebe `now`).
* &#x20;Dados não são compartilhados entre dispositivos; limpar o navegador apaga contas locais.
* &#x20;SHA-256 não é KDF lento — aceitável apenas porque não existe servidor nem vazamento remoto no MVP.
* &#x20;Migração: novo `SCHEMA\_VERSION` + função de migração no `loadState`.

**Referências:** Lei nº 13.709/2018 (LGPD), art. 6º (finalidade, necessidade, segurança); OWASP ASVS 4.0.3, V2 (Autenticação); Evans, *Domain-Driven Design* (2003) — *Repository*.

