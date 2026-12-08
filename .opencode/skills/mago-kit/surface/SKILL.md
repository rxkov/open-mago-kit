---
name: surface
description: Audita a superfície web de um alvo autorizado com mago-kit — headers, TLS, cookies, CSP, CORS, CSRF, upload, JS secrets, sourcemaps, API specs e exposição de arquivos.
---

# surface — superfície web com mago-kit

`$URL` = URL viva e autorizada. `$HOST` = host sem esquema. `$R = uv run mago-kit run`.

## Passivo (bounded, seguro)

```bash
$R web_probe "$URL"
$R http_request "$URL" --method=OPTIONS
$R tech_fingerprint "$URL"
$R waf_detect "$URL"
$R cms_detect "$URL"
$R favicon_hash "$URL"
$R security_headers "$URL"
$R server_info "$URL"
$R security_txt "$URL"
$R tls_probe "$HOST"
$R ssl_audit "$HOST"
$R cert_parse "$HOST" --live --port=443
$R csp_audit "$URL"
$R cookie_audit "$URL"
$R clickjacking_audit "$URL"
$R cache_audit "$URL"
$R etag_audit "$URL"
$R alt_svc_audit "$URL"
$R permissions_policy_audit "$URL"
$R csrf_audit "$URL"
$R sri_audit "$URL"
$R mixed_content_audit "$URL"
$R https_redirect_audit "$HOST"
$R crossdomain_audit "$URL"
$R auth_audit "$URL"
$R password_audit "$URL"
$R upload_audit "$URL"
$R error_disclosure "$URL"
$R html_comments "$URL"
$R dir_listing "$URL"
$R js_secrets "$URL"
$R js_harvest "$URL"
$R js_parse "$URL"
$R sourcemap_extract "$URL"
$R api_spec_discover "$URL"
$R openapi_discover "$URL"
$R graphql_discover "$URL"
```

## Ativo (só autorizado, rate baixo)

```bash
$R cors_audit "$URL" --active --rate=5
$R cms_detect "$URL" --active
$R admin_discover "$URL" --limit=100 --rate=5
$R backup_discover "$URL" --limit=100 --rate=5
$R git_exposure "$URL"
$R dir_discover "$URL" --ext=.php,.bak,.json --threads=10 --rate=5
$R web_fuzzer "$URL" --threads=10 --rate=5 --status-codes=200,301,302,401,403
```

## Leitura

- Header ausente/weak → candidato de misconfig, não vuln sozinho. Correlacione com impacto (XSS chain, clickjacking, cache poisoning, token leak).
- `js_secrets` devolve hash, nunca o segredo. `sourcemap_extract` exposto → código-fonte.
- `cors_audit` só vira finding com origem atacante refletida + credenciais.
- `dir_discover`/`web_fuzzer` 200/301/401/403 entram como superfície; 200 de backup/config/env é high.

## Saída

`surface-<tool>.jsonl` + resumo: stack, TLS, headers fracos, endpoints, specs, exposição e próximo teste.
