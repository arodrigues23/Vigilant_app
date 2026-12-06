# ADR-002 — Algoritmo de rotas seguras: Dijkstra multiperfil sobre grafo simulado + safetyScore explicável

* **Status:** Aceito
* **Data:** 2026-10-30 (Iteração 1, validado na Iteração 2)
* **Decisores:** Arthur
* **Rastreabilidade:** RF-04, RF-10, RF-11, RN-05, RN-06, RNF-02 · `src/services/routeEngine.ts` · `tests/unit/routeEngine.test.ts`, `tests/integration/routing.integration.test.ts`

## Contexto

O produto precisa recomendar rotas que **(1) evitem zonas de risco**, **(2) minimizem fluxo de pessoas** quando o usuário quer discrição e **(3) evitem trânsito**. A banca precisa entender **por que** uma rota foi recomendada, e os testes precisam ser **determinísticos**. Serviços externos (OSRM, Google Directions) não aceitam uma função de custo customizada por risco sem infraestrutura própria e exigiriam rede/chaves.

## Decisão

### 1\. Modelo de cidade

Grafo **simulado e determinístico** (`cityGraph.ts`): malha 14×14 de interseções sobre o *bounding box* da demonstração, com vias **arteriais** (mais trânsito), **coletoras**, **locais**, **diagonais** aleatórias (PRNG *mulberry32* com seed fixa) e **polos de concentração de pessoas**. 196 nós e 425 trechos.

### 2\. Condições por trecho (normalizadas 0..1)

* **risco** = máx. sobre as zonas de `peso(nível) × proximidade`, onde peso = baixa 0,25 · média 0,5 · alta 0,8 · crítica 1,0; proximidade = 1 dentro do raio de perigo, decaindo linearmente de 0,6 → 0 no anel de atenção.
* **pessoas** = fluxo basal do trecho, elevado por ocorrências de aglomeração/fluxo alto próximas.
* **trânsito** = congestionamento basal, elevado por ocorrências de perigo de trânsito/trânsito alto próximas.
* Zonas = históricas + **temporárias** (ocorrências abertas de perigo físico) + **evitar área** (pedido do usuário).

### 3\. Busca por perfil (Dijkstra com heap binário)

`custo(trecho) = comprimento × (1 + wR·risco + wP·pessoas + wT·trânsito)`

|Perfil|wR|wP|wT|Uso|
|-|-|-|-|-|
|Mais segura|15|0,5|0,5|Padrão recomendado|
|Menor fluxo de pessoas|8|5|0,3|Discrição / evitar aglomeração|
|Evitar trânsito|8|0,3|5|Não ficar preso em gargalo|
|Mais rápida (referência)|0|0|0,6|**Só para comparação** — rotulada|

Rotas idênticas são **deduplicadas** (acumulam os perfis no rótulo).

### 4\. Pontuação única e comparável (safetyScore 0–100)

Com médias ponderadas pelo comprimento:

```
risco    = 60 × (0,6 × riscoMédio + 0,4 × riscoMáximo)
pessoas  = 20 × pessoasMédio  × sensibilidadePessoas   (preferência 0..1)
trânsito = 20 × trânsitoMédio × sensibilidadeTrânsito  (preferência 0..1)
safetyScore = round(100 − risco − pessoas − trânsito)
```

A recomendada é a de **maior safetyScore** (empate → menor distância). O **risco máximo** entra na fórmula para que atravessar 50 m de zona crítica não seja “diluído” por 5 km de trajeto calmo.

## Alternativas consideradas

|Alternativa|Por que não|
|-|-|
|A\*|Ganho irrelevante em 196 nós (< 5 ms por busca); heurística admissível fica complexa com custos multiplicativos|
|Bloquear trechos de risco (custo ∞)|Pode não existir rota alternativa; usuário fica sem resposta. Penalidade alta preserva a resposta e o alerta é exibido|
|k-caminhos mais curtos (Yen)|Gera alternativas parecidas entre si; os perfis geram alternativas **com significado** para o usuário|
|Machine learning de risco|Sem dados reais rotulados; inexplicável para a defesa|
|OSRM/GraphHopper|Exige servidor e extração de OSM; fica como evolução mantendo a mesma função de custo|

## Consequências

* &#x20;Explicável: cada card mostra as **três penalidades** que somam o desconto do score.
* &#x20;Testável: 40+ asserções sobre fórmula, desvio de zona, aglomeração, trânsito, ETA, “evitar área”, encerramento de ocorrência e desempenho (RNF-02).
* As rotas não seguem ruas reais — limitação **declarada** (DEF-006) e coerente com dados simulados.
* &#x20;Migração: substituir `cityGraph` por um grafo derivado do OSM mantém `edgeCost` e `computeSafetyScore` intactos.

**Referências:** Dijkstra, E. W. “A note on two problems in connexion with graphs”, *Numerische Mathematik* 1 (1959); Cormen et al., *Algoritmos: Teoria e Prática*, cap. 24; Sommerville, cap. 4 (requisitos de confiabilidade e proteção).

