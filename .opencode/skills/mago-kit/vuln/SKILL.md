---
name: vuln
description: Probes ativos bounded do mago-kit (XSS, SQLi, NoSQLi, SSTI, CMDi, SSRF, LFI, open redirect, CRLF, XXE, GraphQL, JWT, verb/trace/smuggling, payment, rate limit) com confirmação via exploit_validate.
---

# vuln — validação bounded com mago-kit

**Pré-condição:** `scope.md` com `modo: ativo`, host na lista e autorização escrita. `$URL` só de artefato de recon. `$R = uv run mago-kit run`.

## Ordem de ataque (CKC: Exploitation/validação, MITRE T1190)

```bash
# injeção
$R xss_probe "$URL" --params=q,search,id,page
$R sqli_probe "$URL" --params=id,q
$R nosqli_probe "$URL" --params=id
$R ssti_probe "$URL" --params=name
$R cmdi_probe "$URL" --params=cmd,exec
$R lfi_probe "$URL"
$R xxe_probe "$URL"

# server-side / redirect
$R ssrf_probe "$URL"
$R open_redirect_probe "$URL"
$R crlf_probe "$URL"
$R host_header_audit "$URL"
$R smuggling_probe "$URL"

# auth / lógica
$R verb_tamper "$URL"
$R trace_probe "$URL"
$R jwt_audit "$TOKEN" --try-secrets
$R auth_audit "$URL"
$R rate_limit_audit "$URL" --count=3

# APIs
$R graphql_audit "$URL"
$R oauth_redirect_validator --client-id=... --base-redirect=... --output=.opencode/runs/<slug>/oauth.json
$R oidc_trust_mapper --workflow=... --output=.opencode/runs/<slug>/oidc.json

# pagamento / lógica de negócio (só sandbox/conta própria)
$R payment_audit "$URL" --checkout=/checkout --payment=/pay --auth="$TOKEN"

# agregados
$R web_vuln_scan "$URL"
$R exploit_validate "$URL" --types=xss,sqli,open_redirect,ssrf,ssti,cmdi,lfi,nosqli,xxe
```

## Interpretação

- Só `confirmed` quando o canary reflete/executa de forma reproduzível e `exploit_validate` confirma com a mesma URL/param.
- `score=100` do tool não é severidade final; triage recalcula CVSS.
- WAF/429/5xx: pare o host, registre, não contorne.
- Sem OOB, sem escrita, sem persistência, sem dado de terceiro. Canary e PoC mínimo apenas.

## Saída

`vuln-<classe>.jsonl` + lista `confirmed|candidate` com URL, param, payload, evidência e hipótese de impacto. Se nada medium+, diga o que testar na próxima cadeia.
