# Changelog

Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) · Versionamento: [SemVer](https://semver.org/lang/pt-BR/).

## \[1.0.2] — MVP do Projeto Integrador (CEUB 2026/2)

### Adicionado

* Tela **Acesso Seguro** (login, cadastro com senha hash SHA-256 + salt, acesso de demonstração) — US-01.
* **Mapa** Leaflet com zonas de risco (perigo + atenção), marcadores de ocorrências, busca de destino, toque no mapa, camadas e fallback offline — US-02, US-03.
* **Motor de rotas seguras**: Dijkstra multiperfil (mais segura, menor fluxo de pessoas, evitar trânsito, referência) com **safetyScore 0–100** explicável, ETA a pé/carro e alertas — US-04 (ADR-002).
* **Rota evitando área** a partir de uma ocorrência — US-10.
* **Central de emergência**: S.O.S com confirmação e atalhos 190/192/193, feed com filtros por status e busca, registro de ocorrência validado — US-05, US-06, US-09.
* **Detalhes da ocorrência viva**: tempo decorrido em tempo real, confirmações, linha do tempo, atualização de status, acompanhar e compartilhar — US-07, US-08, US-12, US-13.
* **Perfil**: sensibilidade a pessoas/trânsito, restauração dos dados de demonstração — US-11, US-14.
* Persistência local versionada com seed fictício (ADR-003).
* 124 testes (unitários + integração), cobertura ≈ 97%, CI e release no GitHub Actions.
* Documentação completa em `docs/` (jornada, BPMN, requisitos, arquitetura/UML/dados, qualidade, gestão A01–A12, ADRs, handover, fichas, guia de defesa).

### Corrigido

* DEF-001 a DEF-005 (ver `docs/defects-and-issues.md`).

### Limitações conhecidas

* DEF-006 grafo viário simulado; DEF-007 sessão sem expiração; DEF-008 hash sem KDF lento.

