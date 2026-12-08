---
name: report
description: Converte artefatos RESULT_JSON do mago-kit em report draft de bug bounty — dedupe, CVSS 3.1, PoC reproduzível, evidência e redaction.
---

# report — de artefato a draft

Entrada: `.opencode/runs/<slug>/*.jsonl` (linhas `RESULT_JSON:` e JSON do `js_secrets`). Sem request novo.

## Pipeline

1. **Inventário** — liste tool, target, status, score/tier, findings e caminho.
2. **Evidência** — mantenha só o que tem URL + parâmetro/payload + resposta observada. Sem artefato → descarta.
3. **Dedupe** — chave `(host, classe, parâmetro, causa)`. Uma causa = um draft.
4. **Confirmação** — `confirmed` se reproduz com a mesma URL/param e `exploit_validate` confirma; senão `candidate` (não reporta).
5. **CVSS 3.1** — vetor completo + justificativa. Use `score`/`tier` como sinal, nunca como nota final.
6. **Redaction** — token, cookie, Authorization, PII e dado de cliente fora. `js_secrets` já hasheia.
7. **Duplicata** — descreva a busca por prior art (mesmo host/classe) e o risco.

## Template do draft

```md
# <classe> em <host>

- Severidade: <critical|high|medium|low> — CVSS 3.1 `<vetor>` (<nota>)
- Asset: <URL>
- Status: confirmed | candidate
- CKC/MITRE: <fase> / <tática> / <técnica>

## Resumo
<2–4 linhas, impacto em linguagem de negócio>

## Pré-condições
<conta própria, auth, estado>

## Passos de reprodução
1. <request redigido>
2. <payload/param>
3. <resposta observada>

## Evidência
- `.opencode/runs/<slug>/<tool>.jsonl` — <linha/timestamp>

## Impacto
<o que o atacante ganha, sem exagero>

## Remediação
<diretriz curta>

## Notas
<rate, escopo, duplicata, limitações>
```

## Gate de saída

Um draft por causa, todos `confirmed`, CVSS justificado, evidência linkada, segredo redigido. O operador submete; você nunca submete.
