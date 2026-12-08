---
name: recon
description: Recon passivo/ativo de um alvo autorizado com mago-kit — DNS, subdomínio, URL histórica, parâmetros, robots, crawler. Inclui o mapa CKC/MITRE de todas as fases.
---

# recon — descoberta de ativos com mago-kit

`$T` = domínio raiz autorizado. `$R = uv run mago-kit run`. Artefatos em `.opencode/runs/<slug>/`.

## Mapa CKC / MITRE (usar em toda rodada)

| CKC | MITRE (tática/técnica) | Tools mago-kit | Modo |
|---|---|---|---|
| Reconnaissance | TA0043 / T1590 network info | `whois_osint`, `rdap_lookup`, `dns_records`, `dns_deep`, `dnssec_check`, `spf_dmarc_check`, `caa_check`, `mx_check`, `asn_pivot` | passivo |
| Reconnaissance | TA0043 / T1596 technical DBs | `crtsh_enum`, `subdomain_aggregate`, `shodan_scan`, `binaryedge_scan`, `netlas_scan`, `zoomeye_scan`, `commoncrawl_urls` | passivo |
| Reconnaissance | TA0043 / T1593 open sites | `wayback_urls`, `wayback_params`, `dork_builder`, `github_dork` | passivo |
| Reconnaissance | TA0043 / T1595 active scan | `dns_bruteforce`, `dns_permute`, `zone_transfer`, `subdomain_takeover`, `port_scan`, `http_probe`, `tcp_ping` | ativo |
| Discovery | TA0007 / T1046 service discovery | `port_scan`, `service_detect`, `banner_grab`, `vhost_discover` | ativo |
| Discovery | TA0007 / T1083 file discovery | `robots_sitemap`, `crawler`, `dir_discover`, `web_fuzzer`, `admin_discover`, `backup_discover` | ativo |
| Collection | TA0009 / T1213 data from repos | `js_secrets`, `js_harvest`, `sourcemap_extract`, `git_exposure`, `security_txt` | passivo |
| Exploitation (validação) | TA0001 / T1190 public app | skill `vuln` | ativo |

Nunca passe de "Exploitation (validação)". Nada de instalação, C2, exfiltração ou impacto.

## Passivo (sempre)

```bash
$R target_normalize "$T"
$R whois_osint "$T"
$R rdap_lookup "$T"
$R dns_records "$T"
$R dns_deep "$T"
$R dnssec_check "$T"
$R spf_dmarc_check "$T"
$R caa_check "$T"
$R mx_check "$T"
$R subdomain_aggregate "$T" --sources=crtsh,commoncrawl,wayback
$R crtsh_enum "$T"
$R wildcard_detect "$T"
$R wayback_urls "$T" --limit=500 --rate=5
$R wayback_params "$T" --limit=200
$R commoncrawl_urls "$T" --limit=500
$R robots_sitemap "https://$T"
$R security_txt "https://$T"
```

## Ativo (só com autorização no scope.md)

```bash
$R dns_bruteforce "$T"
$R dns_permute "$T" --resolve
$R zone_transfer "$T"
$R subdomain_takeover "$T" --max-subs=200
$R port_scan "$HOST" --ports=80,443,8080,8443 --timeout=1.0 --rate=5
$R service_detect "$HOST" --port=443
$R http_probe "https://$T" --concurrency=4 --rate=5
$R http_probe "$URL1,$URL2" --rate=5
$R crawler "https://$T" --max-pages=50 --rate=5
$R param_discover "$URL" --active --rate=5
```

## Normalização de URLs

```bash
$R url_extract "$URL"                       # ou arquivo local
$R url_normalize .opencode/runs/<slug>/urls.txt --domain="$T"
```

## Saída

Grave `recon-<tool>.jsonl` e devolva: hosts vivos, URLs com query, endpoints de API, params, tech, evidência e zeros. Sem URL inventada — só o que saiu de tool.
