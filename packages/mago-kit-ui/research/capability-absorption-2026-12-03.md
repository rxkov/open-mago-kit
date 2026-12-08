# Capability Absorption Map (2026-12-03)

## Scope

This document maps the repositories requested in the expansion goal to mago-kit modules.
Status is grounded in current codebase inspection (`src/`, `tests/`, `research/`) and
sampled GitHub metadata/source inspection via GitHub API for representative repos.

## Status Legend

| Status | Meaning |
|---|---|
| `EXISTS` | Native capability already present in mago-kit |
| `ADDED` | Native capability added in this session |
| `PARTIAL` | Some capability exists; needs deeper absorption |
| `ADAPTER` | External tool/API boundary; keep as optional adapter, not core copy |
| `PLANNED` | Mapped, not implemented yet; next incremental batch |

## Absorption Principles

- Native Python implementation first; wrappers/adapters only where native is impractical.
- No mocks/placeholders as capability substitutes; tests required for added modules.
- Consolidate overlapping tools into reusable engines (DNS, HTTP, IOC, secrets, scan pipelines).
- Respect licenses: permissive code may inform/adapt with attribution; copyleft/AGPL used as reference/adapter boundary only.
- OPSEC/safety: non-destructive defaults, explicit opt-in for active/intrusive checks.

## 1. Recon & OSINT

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| OWASP/Amass | Attack surface mapping, subdomain enum, graph/ASN/DNS data sources | `recon/enum/*`, `recon/domain/*`, `recon/asn_pivot.py`, `recon/dns/*` | PARTIAL |
| projectdiscovery/subfinder | Passive subdomain sources, provider registry | `recon/domain/sources.py`, `recon/enum/subdomain_*`, `recon/subdomain_aggregate.py` | ADDED/PARTIAL |
| aboul3la/Sublist3r | Multi-source subdomain aggregation | `recon/enum/subdomain_enum*`, `recon/subdomain_aggregate.py` (crtsh+commoncrawl+wayback) | ADDED/PARTIAL |
| ProjectAnte/dnsgen | DNS permutation wordlist generation | `recon/domain/permutations.py` (`number_suffix`, `word_affix`), `recon/dns_bruteforce.py` | ADDED/PARTIAL (dnsgen-inspired algos added) |
| RevoltSecurities/Subdominator | Passive subdomain enumeration | `recon/domain/sources.py` | PLANNED |
| m8sec/subscraper | Subdomain scraping/enum | `recon/enum/*` | PLANNED |
| SpiderLabs/HostHunter | VHost/host discovery from IPs | `web/vhost_discover.py` (Host-header baseline diff, bounded) | ADDED/PARTIAL |
| guelfoweb/knock | Subdomain brute/wordlist | `recon/dns_bruteforce.py`, `recon/enum/subdomain_enum*` | ADDED/PARTIAL |
| UnaPibaGeek/ctfr | CT logs subdomain discovery | `recon/crtsh_enum.py`, `recon/domain/crtsh_source.py` | ADDED/PARTIAL |
| atenreiro/opensquat | Domain typo/homograph monitoring | `recon/domain_squat_check.py`, `recon/domain/permutations.py` | ADDED/PARTIAL |
| elceef/dnstwist | Domain permutation/fuzzing, phishing detection | `recon/domain/_algorithms.py`, `recon/domain/permutations.py`, `web/typosquat/*` (added tld_swap) | PARTIAL/ENHANCED |
| mschwager/fierce | DNS recon, zone transfer checks, brute | `recon/dns_bruteforce.py`, `recon/dns/dns_deep*`, `recon/zone_transfer.py`, `recon/srv_enum.py` | ADDED/PARTIAL |
| xnl-h4ck3r/waymore | Wayback/CommonCrawl/URL harvesting | `recon/wayback_urls.py`, `recon/commoncrawl_urls.py`, `recon/url/wayback_params.py`, `web/url_extract.py` | ADDED/PARTIAL |
| xnl-h4ck3r/xnLinkFinder | Endpoint/param extraction from files/URLs | `web/url_extract.py`, `web/js_secrets.py` | ADDED |
| xnl-h4ck3r/xnldorker | Dork generation/automation | `osint/dork_builder.py`, `osint/_dorks.py`, `osint/github_dork.py` | ADDED/PARTIAL |
| xnl-h4ck3r/urless | URL dedupe/filter/normalize | `web/url_extract.py`, `web/url_normalize.py`, `recon/url/normalize.py` | ADDED/PARTIAL |
| vortexau/dnsvalidator | DNS resolver validation | `recon/dns_validator.py`, `core/dns/*` | ADDED/PARTIAL |
| soxoj/maigret | Username OSINT across many sites | `recon/enum/username_hunt*`, `recon/username_hunt.py` (CLI ToolBase, expanded manifest, errorType/message, regexCheck, nsfw) | ADDED/PARTIAL |
| sherlock-project/sherlock | Username enumeration | `recon/enum/username_hunt*`, `recon/username_hunt.py` (CLI ToolBase, expanded manifest, errorType/message, regexCheck, nsfw) | ADDED/PARTIAL |
| smicallef/spiderfoot | OSINT automation/correlation | `recon/*`, `osint/*`, `intel/*` (modular graph) | PARTIAL |
| s0md3v/Photon | Crawler/OSINT extraction | `web/page_extract.py`, `web/url_extract.py`, `web/robots_sitemap.py`, `web/html_comments.py` | ADDED/PARTIAL |
| lanmaster53/recon-ng | Modular recon framework | mago-kit CLI/module architecture | PARTIAL (architectural alignment) |
| blacklanternsecurity/bbot | Recursive OSINT scanner | module/pipeline composition | PLANNED |
| ivre/ivre | Network recon framework/data | `net/*`, `intel/*` | PLANNED |
| laramies/theHarvester | Emails/subdomains/hosts from public sources | `osint/email_harvest.py`, `recon/email_*`, `recon/enum/*` | ADDED/PARTIAL |
| laramies/metagoofil | Public document metadata extraction | `osint/email_harvest.py`, `osint/email/doc_metadata.py` (native OOXML/PDF + optional exiftool) | ADDED/PARTIAL |
| obheda12/GitDorker | GitHub dorking | `osint/dork_builder.py`, `osint/github_dork.py` | ADDED/PARTIAL |
| m4ll0k/SecretFinder | Secrets/endpoints in JS | `web/js_secrets.py`, `web/url_extract.py` | EXISTS/ADDED |
| darkoperator/dnsrecon | DNS enumeration/zone transfer/brute/SRV | `recon/dns_bruteforce.py`, `recon/dns/*`, `recon/zone_transfer.py`, `recon/dkim_check.py`, `recon/spf_dmarc_check.py`, `recon/srv_enum.py`, `recon/caa_check.py`, `recon/dnssec_check.py`, `recon/mta_sts_check.py`, `recon/email_security_audit.py`, `recon/dns_cache_snoop.py` | ADDED/PARTIAL |

## 2. Web & HTTP

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| maurosoria/dirsearch | Content discovery, wordlists, recursion, filters | `web/dir_discover.py`, `web/backup_discover.py` (known paths + extension variants, consolidated), `web/admin_discover.py` | PARTIAL/ENHANCED (extensions, status filters, wordlist, backup/admin probes) |
| s0md3v/Arjun | HTTP parameter discovery | `web/param_discover.py` (passive + bounded active GET/POST heuristic) | ADDED/PARTIAL |
| EnableSecurity/wafw00f | WAF fingerprinting | `web/waf_detect.py` (passive signatures, expanded WAF/CDN set) | ADDED/PARTIAL |
| s0md3v/XSStrike | XSS detection/fuzzing/context analysis | `web/vuln_scan.py`, `web/xss_probe.py` (reflection/context/unescaped indicator) | ADDED/PARTIAL |
| GerbenJavado/LinkFinder | JS endpoint extraction | `web/js_secrets.py`, `web/url_extract.py` | EXISTS/ADDED |
| urbanadventurer/WhatWeb | Web tech fingerprinting | `web/tech_fingerprint.py` (headers/body/cookies/meta generator, fetch-injectable), `web/js_lib_detect.py`, `web/cms_detect.py`, `web/server_info.py` | ADDED/PARTIAL |
| SamJoan/droopescan | CMS scanner (Drupal/SilverStripe/WordPress) | `web/cms_detect.py` (passive signatures + optional bounded active CMS path probes) | ADDED/PARTIAL |
| Ekultek/WhatWaf | WAF detection/bypass hints | `web/waf_detect.py` (detection subset; bypass hints not automated) | ADDED/PARTIAL |
| codingo/VHostScan | Virtual host discovery | `web/vhost_discover.py` | ADDED |
| arthaud/git-dumper | Exposed .git dump detection | `web/git_exposure.py` | ADDED (safe detection) |
| defparam/smuggler | HTTP request smuggling detection | `web/smuggling_probe.py` (conservative ambiguity indicator) | ADDED/PARTIAL |
| santoru/shcheck | Security headers check | `web/security_headers.py` (extended required+recommended COOP/CORP/COEP + value checks: referrer-policy unsafe-url, XCTO nosniff, HSTS max-age, XFO ALLOW-FROM) | ADDED/PARTIAL |
| denandz/sourcemapper | Sourcemap extraction | `web/sourcemap_extract.py` | ADDED |
| devanshbatham/ParamSpider | Param mining from web archives | `recon/url/wayback_params.py`, `web/param_discover.py` | PARTIAL |
| mitmproxy/mitmproxy | Intercepting proxy/HTTP tooling | `web/har_parse.py` ingestion, `web/*` analysis modules; proxy runtime adapter boundary | ADDED/PARTIAL/ADAPTER |

## 3. Vulnerability & Exploitation

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| sqlmapproject/sqlmap | SQLi detection/exploitation | `web/fuzzing/sqlmap_wrapper.py` (wrapper), `web/sqli_probe.py` (native bounded error-based + boolean-diff heuristic), `web/vuln_scan.py` (native indicators) | ADAPTER/PARTIAL |
| vladko312/SSTImap | SSTI detection/exploitation | `web/ssti_probe.py` (safe canary detection) | ADDED/PARTIAL |
| epinna/tplmap | Template injection | `web/ssti_probe.py` (safe canary detection) | ADDED/PARTIAL |
| commixproject/commix | Command injection | `web/cmdi_probe.py` (benign echo canary detection) | ADDED/PARTIAL |
| codingo/NoSQLMap | NoSQL injection | `web/nosqli_probe.py` (error/differential heuristics) | ADDED/PARTIAL |
| s0md3v/Corsy | CORS misconfig detection | `web/cors_audit.py` | EXISTS/ENHANCED (active origin-bypass probes) |
| dolevf/graphql-cop | GraphQL security audit | `web/graphql_discover.py`, `web/graphql_audit.py` (introspection/GET/batch/alias/field-suggestions/verbosity) | ADDED/PARTIAL |
| nikitastupin/clairvoyance | GraphQL schema recovery | `web/graphql_audit.py` (introspection checks) + planned schema recovery | PARTIAL |
| ticarpi/jwt_tool | JWT testing/tampering/cracking | `web/auth/jwt.py`, `web/jwt_audit.py` | ADDED/PARTIAL |
| knownsec/pocsuite3 | PoC framework | adapter/reference boundary; no embedded exploit framework | ADAPTER |
| threat9/routersploit | Embedded device exploitation | adapter boundary | ADAPTER |
| foospidy/payloads, swisskyrepo/PayloadsAllTheThings | Payload collections | `web/payload_bank.py` (sanitized detection payloads: xss/ssti/sqli/nosqli/cmdi/path/lfi/redirect/ssrf/xxe/crlf/jwt/header-injection) | ADDED/PARTIAL |
| rapid7/metasploit-framework | Exploitation framework | external adapter only | ADAPTER |
| byt3bl33d3r/CrackMapExec | AD/network post-exploitation | external adapter | ADAPTER |
| Pennyw0rth/NetExec | Network/AD pentest toolkit | external adapter | ADAPTER |

## 4. Binary & Exploit Development

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| Gallopsled/pwntools | Exploit dev primitives | `adapters/binary/*` (planned), native helpers | PLANNED/ADAPTER |
| angr/angr | Binary analysis/symbolic execution | adapter boundary | ADAPTER |
| NationalSecurityAgency/ghidra | Reverse engineering framework | external adapter/report integration | ADAPTER |
| radareorg/radare2 | RE framework | external adapter | ADAPTER |
| AFLplusplus/AFLplusplus | Fuzzing | external adapter | ADAPTER |
| google/atheris | Python fuzzing | dev/test tooling integration | PLANNED |
| jtpereyda/boofuzz | Protocol fuzzing | native protocol fuzz primitives (planned) | PLANNED |
| androguard/androguard | Android analysis | `adapters/mobile/*` | PLANNED/ADAPTER |
| blackberry/pe_tree | PE analysis | `forensics/binary_info.py` (PE header/sections/entropy + embedded signatures) | ADDED/PARTIAL |
| mandiant/flare-floss | Obfuscated string extraction | `forensics/strings_extract.py` (ASCII/UTF-16LE static subset), FLOSS-like heuristics planned | ADDED/PARTIAL |
| ReFirmLabs/binwalk | Firmware/file signature extraction | `forensics/binary_info.py` (magic + embedded signature scan + ELF/PE/Mach-O parsing), `forensics/entropy.py` (Shannon entropy/chunk analysis), `forensics/archive_inspect.py` (safe zip/tar metadata+zip-slip subset) | ADDED/PARTIAL |
| horsicq/Detect-It-Easy | File type/packer detection | `forensics/binary_info.py` (magic/headers/sections/entropy/embedded signatures), `forensics/entropy.py` (dedicated entropy/packed indicator) | ADDED/PARTIAL |
| longld/peda | GDB exploit helper | external adapter | ADAPTER |
| JonathanSalwan/ROPgadget | ROP gadget finder | external adapter/native ELF parsing planned | PLANNED/ADAPTER |

## 5. Network & Protocols

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| secdev/scapy | Packet crafting/dissection | `forensics/pcap_summary.py`, `net/packet/*` native subset; scapy adapter for advanced craft | ADDED/PARTIAL/ADAPTER |
| fortra/impacket | Windows/network protocol implementations | adapter boundary | ADAPTER |
| nmap/nmap | Port/service scanning NSE | `net/port_scan.py`, `net/tcp_ping.py`, `net/scan_parse.py` (XML ingest) | ADDED/PARTIAL/ADAPTER |
| robertdavidgraham/masscan | Fast port scan | `net/scan_parse.py` (Masscan JSON ingest), adapter boundary | ADDED/PARTIAL/ADAPTER |
| naim94a/pcap | PCAP parsing | `net/packet/pcap.py` | EXISTS/PARTIAL |
| fox-it/dissect | Forensic parsers | `forensics/pcap_summary.py`, `net/packet/*`, `forensics/*` | ADDED/PARTIAL |
| nabla-c0d3/sslyze | TLS scanning | `web/ssl_audit.py`, `web/tls/*` native subset | ADDED/PARTIAL |
| darkoperator/dnsrecon | DNS recon | `recon/dns/*`, `recon/zone_transfer.py` | PARTIAL |
| ivre/ivre | Network recon DB | intel/net integration planned | PLANNED |
| byt3bl33d3r/Interlace | Tool orchestration | mago-kit pipeline/CLI orchestration | PLANNED |

## 6. Active Directory & Windows

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| dirkjanm/BloodHound.py | AD enumeration collector | `adapters/ad/*` | ADAPTER |
| fortra/impacket | SMB/Kerberos/LDAP protocols | `adapters/ad/*` | ADAPTER |
| byt3bl33d3r/CrackMapExec | AD post-exploitation | adapter boundary | ADAPTER |
| Pennyw0rth/NetExec | AD/network pentest | adapter boundary | ADAPTER |
| PowerShellMafia/PowerSploit | PowerShell offensive modules | reference only (Windows/PowerShell) | ADAPTER |
| GhostPack/Rubeus | Kerberos abuse | reference/adapter boundary | ADAPTER |
| SpecterOps/BloodHound | AD attack path graph | data import/adapter | ADAPTER |
| byt3bl33d3r/DeathStar | AD automation | reference/adapter boundary | ADAPTER |

## 7. Wireless & Hardware

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| aircrack-ng/aircrack-ng | Wi-Fi auditing | `adapters/wireless/*` | ADAPTER |
| wifiphisher/wifiphisher | Rogue AP phishing | adapter/reference | ADAPTER |
| derv82/wifite2 | Automated Wi-Fi attacks | adapter | ADAPTER |
| kismetwireless/kismet | Wireless monitoring | adapter/data ingest | ADAPTER |
| whad-team/whad-client | Wireless protocols | adapter | ADAPTER |
| jopohl/urh | Radio protocol analysis | adapter | ADAPTER |

## 8. Mobile

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| androguard/androguard | APK/DEX analysis | `adapters/mobile/*` | PLANNED/ADAPTER |
| MobSF/Mobile-Security-Framework-MobSF | Mobile SAST/DAST framework | external adapter | ADAPTER |
| skylot/jadx | Dex decompiler | external adapter | ADAPTER |
| objectionary/objection | Runtime mobile exploration | external adapter | ADAPTER |
| frida/frida | Dynamic instrumentation | external adapter | ADAPTER |
| iBotPeaches/Apktool | APK decode/rebuild | external adapter | ADAPTER |

## 9. Malware & Forensics

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| volatilityfoundation/volatility3 | Memory forensics | external adapter | ADAPTER |
| fox-it/dissect | Forensic artifact parsing | `forensics/pcap_summary.py`, `forensics/*`, `net/packet/*` | ADDED/PARTIAL |
| mandiant/flare-floss | String deobfuscation | `forensics/strings_extract.py` (static subset) | ADDED/PARTIAL |
| YARA-Rules/rules | Detection rules dataset | `intel/yara_lite.py` (native subset matcher; rules ingest) | ADDED/PARTIAL |
| VirusTotal/yara | Pattern matching engine | `intel/yara_lite.py` (native subset) + optional libyara adapter | ADDED/ADAPTER |
| kevoreilly/CAPEv2 | Malware sandbox | adapter boundary | ADAPTER |
| CAPESandbox/CAPE | Sandbox | adapter boundary | ADAPTER |
| stamparm/maltrail | Malicious traffic detection | `intel/ioc_match.py` (native IOC indicator matching against text/files), `defense/log_analyzer*` | ADDED/PARTIAL |
| intezer/ThreatIntel | Threat intel data | intel feed adapter | ADAPTER |
| bee-san/pyWhat | Identify strings/data | `intel/ioc/identifier.py`, `intel/ioc/rules.py` (added uuid/mac/btc/eth/sha512) | ADDED/PARTIAL |

## 10. Cloud & Infrastructure

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| bridgecrewio/checkov | IaC scanning | `defense/iac_scan.py` (extended ruleset) | ADDED/PARTIAL |
| Checkmarx/kics | IaC scanning | `defense/iac_scan.py` (extended ruleset) | ADDED/PARTIAL |
| aquasecurity/trivy | Vuln/misconfig/secret/SBOM scanner | `defense/iac_scan.py`, `defense/secrets/*`, `supplychain/sbom.py`, `supplychain/dependency_audit.py`, `supplychain/vuln_match.py` (lockfile parsing + local advisory match), `supplychain/audit_parse.py` | ADDED/PARTIAL |
| anchore/grype | Vuln scanner for SBOM/images | `supplychain/dependency_audit.py`, `supplychain/vuln_match.py` (local advisory + lockfile inventory subset), `supplychain/audit_parse.py` | ADDED/PARTIAL |
| anchore/syft | SBOM generation | `supplychain/sbom.py`, `supplychain/dependency_audit.py` lockfile awareness | ADDED/PARTIAL |
| duo-labs/cloudmapper | AWS mapping | `cloud/*`, `cloud/posture_audit.py` (config posture subset) | ADDED/PARTIAL |
| prowler-cloud/prowler | Cloud security posture | `cloud/posture/*`, `cloud/posture_audit.py` | ADDED/PARTIAL |
| nccgroup/ScoutSuite | Multi-cloud posture audit | `cloud/posture/*`, `cloud/posture_audit.py` | ADDED/PARTIAL |

## 11. Code & Supply Chain

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| semgrep/semgrep | Pattern SAST | `defense/sast/*`, `defense/sast_scan.py` (AST subset) | ADDED/PARTIAL |
| PyCQA/bandit | Python SAST | `defense/sast/*`, `defense/sast_scan.py` (extended rules) | ADDED/PARTIAL |
| secretlint/secretlint | Secret linting | `defense/secrets/*`, `defense/secrets_scan.py` | ADDED/PARTIAL |
| gitleaks/gitleaks | Secret scanning | `defense/secrets/*`, `defense/secrets_scan.py` (extended rules: mailchimp/newrelic/digitalocean etc.) | ADDED/PARTIAL |
| trufflesecurity/trufflehog | Secret scanning/verification | `defense/secrets/*`, `defense/secrets_scan.py` (extended rules; verify adapters planned) | ADDED/PARTIAL |
| anchore/syft | SBOM | `supplychain/sbom.py` | ADDED/PARTIAL |
| ossf/scorecard | Supply-chain security checks | `supplychain/scorecard_lite.py` (local offline checks) | ADDED/PARTIAL |

## 12. Threat Intelligence

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| MISP/MISP | TIP platform | `intel/stix_extract.py`, `intel/ioc_export.py`, intel normalization/adapters | ADDED/PARTIAL/ADAPTER |
| OpenCTI-Platform/opencti | Threat intel platform | `intel/stix_extract.py`, `intel/ioc_export.py`, intel normalization/adapters | ADDED/PARTIAL/ADAPTER |
| mitre/cti | ATT&CK/CTI data | `core/mitre.py`, `intel/mitre_map.py`, `intel/stix_extract.py`, `intel/*` | ADDED/PARTIAL |
| SigmaHQ/sigma | Detection rules | `intel/sigma_lite.py` (minimal selection/condition matcher) | ADDED/PARTIAL |
| YARA-Rules/rules | YARA rules | `intel/yara_lite.py` (native subset: text/hex strings, any/all/simple and-or condition; no libyara) | ADDED/PARTIAL |
| Neo23x0/sigma | Sigma rules legacy | `intel/sigma_lite.py` (rule ingestion subset) | ADDED/PARTIAL |
| OISF/suricata | IDS/NSM engine | `intel/suricata_rules.py` parser subset, log/pcap detection adapters | ADDED/PARTIAL/ADAPTER |
| intelowlproject/IntelOwl | Intel orchestration | adapter/reference | ADAPTER |
| certego/Threat-Intelligence | TI resources | intel feed curation | PLANNED |

## 13. Foundations

| Repo | Key capabilities | mago-kit mapping | Status |
|---|---|---|---|
| encode/httpx | HTTP client | `foundations/http_client.py` adapter, dependency integration | ADDED/PARTIAL |
| aio-libs/aiohttp | Async HTTP | dependency used in project | EXISTS |
| psf/requests | Sync HTTP | `foundations/http_client.py` adapter, dependency used in project | ADDED/PARTIAL |
| rthalley/dnspython | DNS toolkit | `core/dns/*`, optional extra | EXISTS/PARTIAL |
| beautifulsoup/beautifulsoup4 | HTML parsing | optional dependency candidate for web parsing | PLANNED |
| lxml/lxml | Fast XML/HTML parsing | optional dependency candidate | PLANNED |
| pyca/cryptography | Crypto primitives | TLS/cert/JWT/signature support candidate | PLANNED |
| python-hyper/h11 | HTTP/1.1 sans-IO | `core/http/*` planned integration | PLANNED |
| pyca/pyopenssl | OpenSSL bindings | TLS/cert advanced inspection candidate | PLANNED |
| paramiko/paramiko | SSH protocol | adapter/optional for SSH checks | PLANNED |
| pyserial/pyserial | Serial comms | hardware/wireless adapter boundary | ADAPTER |
| construct/construct | Binary parser DSL | forensics/binary parsing candidate | PLANNED |
| kbandla/dpkt | Packet parsing | `forensics/pcap_summary.py`, `net/packet/*` native subset | ADDED/PARTIAL |
| ahupp/python-magic | File type detection | `foundations/filetype.py` native magic/extension subset | ADDED/PARTIAL |

## Implemented in this session

- `src/web/waf_detect.py` - native passive WAF/CDN signature detection (wafw00f/WhatWaf-inspired).
- `src/web/cms_detect.py` - native CMS/framework detection (WhatWeb/droopescan-inspired).
- `src/web/url_extract.py` - native URL/endpoint/param extraction and normalization (LinkFinder/xnLinkFinder/ParamSpider/URLess/waymore-inspired).
- `src/web/param_discover.py` - native parameter discovery from HTML/JS and bounded active GET/POST probing (Arjun-inspired).
- `src/web/git_exposure.py` - safe exposed sensitive-file detection (git-dumper/sourcemapper/dirsearch-inspired).
- `src/defense/iac_scan.py` - native IaC misconfiguration scanner (Checkov/KICS/Trivy-config-inspired).
- `src/defense/secrets/rules.py` - expanded secret detection rules (gitleaks/trufflehog/secretlint-inspired).
- Tests added for all new modules and rule expansion.

## Validation

```bash
uv run pytest -q tests/unit/test_waf_detect.py tests/unit/test_cms_detect.py tests/unit/test_url_extract.py tests/unit/test_param_discover.py tests/unit/test_git_exposure.py tests/unit/test_iac_scan.py tests/unit/test_secrets_rules_expanded.py
```


## Implemented in this session (batch 2)

- `src/web/vhost_discover.py` - VHost header probing with baseline diff (VHostScan-inspired).
- `src/web/sourcemap_extract.py` - SourceMap header/comment discovery and source extraction (sourcemapper-inspired).
- `src/web/graphql_audit.py` - Safe GraphQL audit checks: introspection, GET, batching, aliases, verbose errors (graphql-cop-inspired).
- `src/recon/dns_bruteforce.py` - DNS subdomain bruteforce with wildcard detection (fierce/knock/dnsrecon-inspired).
- `src/web/jwt_audit.py` - JWT audit checks with optional weak-secret verification (jwt_tool-inspired).

Validation:
```bash
uv run pytest -q tests/unit/test_vhost_discover.py tests/unit/test_sourcemap_extract.py tests/unit/test_graphql_audit.py tests/unit/test_dns_bruteforce.py tests/unit/test_jwt_audit.py
# ...... [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'vhost_discover|sourcemap_extract|graphql_audit|dns_bruteforce|jwt_audit'
# dns_bruteforce	Bruteforce subdomains via DNS resolution with wildcard detection
# graphql_audit	Safe GraphQL security audit checks (introspection, batching, GET, verbosity)
# jwt_audit	Audit JWT tokens for common security issues (jwt_tool-inspired checks)
# sourcemap_extract	Discover and parse JavaScript source maps for exposed source paths
# vhost_discover	Discover virtual hosts by Host-header probing and baseline comparison
```


## Implemented in this session (batch 3)

- `src/web/cors_audit.py` - enhanced with Corsy-inspired active probes (null/pre/post-domain/unescaped regex/http origin/underscore reflection), backward-compatible.
- `src/web/dir_discover.py` - enhanced with dirsearch-inspired extensions and status include/exclude filters.
- `src/recon/domain/_algorithms.py` - added dnsgen-inspired `number_suffix` and `word_affix` permutation algorithms.

Validation:
```bash
uv run pytest -q tests/unit/test_cors_audit.py tests/unit/test_cors_audit_active.py tests/unit/test_dir_discover.py tests/unit/test_dir_discover_ext.py tests/unit/test_domain_permutations.py tests/unit/test_domain_dnsgen_algos.py
# ................  [100%]
```


## Implemented in this session (batch 4)

- `src/web/ssti_probe.py` - safe SSTI math-canary probe (SSTImap/tplmap-inspired), active/bounded.
- `src/web/nosqli_probe.py` - safe NoSQLi error/differential heuristic probe (NoSQLMap-inspired), active/bounded.
- `src/web/smuggling_probe.py` - conservative CL/TE ambiguity indicator (Smuggler-inspired), diagnostic only.

Validation:
```bash
uv run pytest -q tests/unit/test_ssti_probe.py tests/unit/test_nosqli_probe.py tests/unit/test_smuggling_probe.py
# ...  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'ssti_probe|nosqli_probe|smuggling_probe'
# nosqli_probe     Safe NoSQL injection heuristic probe (error/differential based)
# smuggling_probe  Conservative HTTP request smuggling ambiguity indicator (safe diagnostic)
# ssti_probe       Safe SSTI detection using non-destructive math canaries
```


## Implemented in this session (batch 5)

- `src/web/cmdi_probe.py` - safe command injection echo-canary probe (commix-inspired).
- `src/web/xss_probe.py` - safe reflected XSS probe with basic context detection (XSStrike-inspired).

Validation:
```bash
uv run pytest -q tests/unit/test_cmdi_probe.py tests/unit/test_xss_probe.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'cmdi_probe|xss_probe'
# cmdi_probe  Safe command injection probe using benign echo canaries
# xss_probe   Safe reflected XSS probe with basic context detection
```


## Implemented in this session (batch 6)

- `src/osint/dork_builder.py` - native dork generation for GitHub/Google/Shodan (GitDorker/xnldorker-inspired).
- `src/recon/wayback_urls.py` - Wayback CDX URL harvesting (Waymore/gau/waybackurls-inspired).

Validation:
```bash
uv run pytest -q tests/unit/test_dork_builder.py tests/unit/test_wayback_urls.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'dork_builder|wayback_urls'
# dork_builder  Generate GitHub/Google/Shodan dorks for a target (GitDorker/xnldorker-inspired)
# wayback_urls  Harvest archived URLs from Wayback CDX for a domain
```


## Implemented in this session (batch 7)

- `src/supplychain/sbom.py` - lightweight SBOM from dependency manifests (Syft-inspired).
- `src/forensics/binary_info.py` - magic detection + basic ELF/PE parsing (Binwalk/Detect-It-Easy/PE-tree lite).
- `src/mago/cli.py` - expanded `TOOL_PACKAGES` to include `forensics`, `crypto`, `supplychain` for discovery.

Validation:
```bash
uv run pytest -q tests/unit/test_sbom_generate.py tests/unit/test_binary_info.py
# ...  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'sbom_generate|binary_info'
# binary_info    Native binary/file metadata and format identification (Binwalk/Detect-It-Easy lite)
# sbom_generate  Generate lightweight SBOM from dependency manifests (Syft-inspired)
```


## Implemented in this session (batch 8)

- `src/intel/sigma_lite.py` - minimal native Sigma-like rule matcher (selection/condition subset).
- `src/supplychain/scorecard_lite.py` - local OpenSSF Scorecard-inspired hygiene checks.

Validation:
```bash
uv run pytest -q tests/unit/test_sigma_lite.py tests/unit/test_scorecard_lite.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'sigma_lite|scorecard_lite'
# scorecard_lite  Local supply-chain hygiene checks (OpenSSF Scorecard-inspired subset)
# sigma_lite      Minimal native Sigma-like rule matcher over JSONL events
```


## Implemented in this session (batch 9)

- `src/recon/enum/username_hunt_core.py` - enhanced manifest probing with Sherlock/Maigret-style fields: `errorType` message/status_code, `errorMsg`, `regexCheck`, `headers`, `request_method`, `isNSFW`.

Validation:
```bash
uv run pytest -q tests/unit/test_username_hunt_sherlock_schema.py tests/unit/test_username_hunt_v2.py tests/unit/test_username_manifest.py
# ...  [100%]
```


## Implemented in this session (batch 10)

- `src/recon/dns_validator.py` - DNS resolver validation for NXDOMAIN hijacking and known-domain correctness (DNSValidator-inspired).

Validation:
```bash
uv run pytest -q tests/unit/test_dns_validator.py
# .  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg dns_validator
# dns_validator  Validate DNS resolvers for NXDOMAIN hijacking and basic correctness
```


## Implemented in this session (batch 11)

- `src/intel/yara_lite.py` - minimal native YARA-like string matcher (subset; no libyara dependency).
- `src/web/payload_bank.py` - sanitized categorized detection payload bank (PayloadsAllTheThings/foospidy-inspired).

Validation:
```bash
uv run pytest -q tests/unit/test_yara_lite.py tests/unit/test_payload_bank.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'yara_lite|payload_bank'
# payload_bank  List curated detection payloads by category (sanitized, foospidy/payloads-inspired)
# yara_lite     Minimal native YARA-like string matcher (subset, no libyara)
```


## Implemented in this session (batch 12)

- `src/web/security_txt.py` - RFC 9116 security.txt fetch/parse (recon/web hygiene).
- `src/web/robots_sitemap.py` - robots.txt/sitemap.xml discovery and parsing (Photon/crawler/dirsearch-inspired discovery).

Validation:
```bash
uv run pytest -q tests/unit/test_security_txt.py tests/unit/test_robots_sitemap.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'security_txt|robots_sitemap'
# robots_sitemap  Fetch and parse robots.txt and sitemap.xml for discovery paths
# security_txt    Fetch and parse RFC 9116 security.txt
```


## Implemented in this session (batch 13)

- `src/web/csp_audit.py` - CSP header audit for unsafe-inline/eval/broad sources/missing directives.
- `src/web/open_redirect_probe.py` - safe open redirect detection via Location header canary.

Validation:
```bash
uv run pytest -q tests/unit/test_csp_audit.py tests/unit/test_open_redirect_probe.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'csp_audit|open_redirect_probe'
# csp_audit            Audit Content-Security-Policy header for common weaknesses
# open_redirect_probe  Safe open redirect detection via Location header canary
```


## Implemented in this session (batch 14)

- `src/osint/email_harvest.py` - native email/host extraction from text/files/pages (theHarvester/Metagoofil-inspired extraction).

Validation:
```bash
uv run pytest -q tests/unit/test_email_harvest.py
# .  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg email_harvest
# email_harvest  Extract emails and hosts from text or files (theHarvester/Metagoofil-inspired)
```


## Implemented in this session (batch 15)

- `src/web/http_methods.py` - OPTIONS/Allow HTTP methods audit (TRACE/risky methods).
- `src/web/clickjacking.py` - clickjacking protection audit (X-Frame-Options / CSP frame-ancestors).

Validation:
```bash
uv run pytest -q tests/unit/test_http_methods.py tests/unit/test_clickjacking.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'http_methods|clickjacking_audit'
# clickjacking_audit  Audit clickjacking protections (XFO/CSP frame-ancestors)
# http_methods        Audit allowed HTTP methods via OPTIONS
```



## Implemented in this session (batch 17)

- `src/forensics/hash_file.py` - multi-algorithm file hashing (forensics/integrity).
- `src/net/tcp_ping.py` - TCP connect ping/latency probe (nmap -PS inspired).

Validation:
```bash
uv run pytest -q tests/unit/test_hash_file.py tests/unit/test_tcp_ping.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'hash_file|tcp_ping'
# hash_file  Compute file hashes (md5/sha1/sha256/sha512)
# tcp_ping   TCP connect check/latency probe
```


## Implemented in this session (batch 18)

- `src/web/server_info.py` - server/banner/technology disclosure audit (WhatWeb/shcheck-adjacent).
- `src/supplychain/dependency_audit.py` - local dependency manifest hygiene audit (Trivy/Grype-inspired heuristics).

Validation:
```bash
uv run pytest -q tests/unit/test_server_info.py tests/unit/test_dependency_audit.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'server_info|dependency_audit'
# dependency_audit  Local dependency manifest hygiene audit (pinning/latest)
# server_info       Audit server/banner/technology disclosure headers
```


## Implemented in this session (batch 19)

- `src/web/cookie_audit.py` - Set-Cookie flag audit (Secure/HttpOnly/SameSite).
- `src/core/mitre.py` - extended ATT&CK tool mappings for newly added mago-kit modules.

Validation:
```bash
uv run pytest -q tests/unit/test_cookie_audit.py
# .  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg cookie_audit
# cookie_audit  Audit Set-Cookie flags (Secure/HttpOnly/SameSite)
```


## Implemented in this session (batch 20)

- `src/recon/crtsh_enum.py` - CT log subdomain enumeration via crt.sh JSON (CTFR-inspired, fetch-injectable).
- `src/recon/domain_squat_check.py` - domain permutation generation + DNS registration/availability check (OpenSquat/DNSTwist-adjacent defensive).

Validation:
```bash
uv run pytest -q tests/unit/test_crtsh_enum.py tests/unit/test_domain_squat_check.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'crtsh_enum|domain_squat_check'
# crtsh_enum         Enumerate subdomains via Certificate Transparency logs (CTFR-inspired)
# domain_squat_check Generate domain permutations and check DNS registration (OpenSquat/DNSTwist-adjacent defensive)
uv run python -m compileall src/recon/crtsh_enum.py src/recon/domain_squat_check.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 21)

- `src/web/ssl_audit.py` - TLS protocol version/cipher posture audit (SSLyze-inspired subset, stdlib ssl, probe-injectable).
- `src/forensics/pcap_summary.py` - classic PCAP parser/summary (pcap/dpkt/Scapy-inspired subset, stdlib struct).

Validation:
```bash
uv run pytest -q tests/unit/test_ssl_audit.py tests/unit/test_pcap_summary.py
# ..  [100%] (4 DeprecationWarning de TLSv1/TLSv1_1 esperados do stdlib ssl)
PYTHONPATH=src uv run python -m mago.cli list | rg 'ssl_audit|pcap_summary'
# pcap_summary  Parse PCAP and summarize packets/protocols (native subset)
# ssl_audit     Audit TLS protocol versions/cipher posture (SSLyze-inspired subset, stdlib)
uv run python -m compileall src/web/ssl_audit.py src/forensics/pcap_summary.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 22)

- `src/intel/suricata_rules.py` - Suricata rule parser subset (msg/sid/rev/classtype/content/app-layer-event) for intel ingestion.
- `src/intel/stix_extract.py` - STIX 2.1 bundle/object extractor for indicators/observables/TTPs/relationships (MITRE CTI/MISP/OpenCTI-adjacent subset).

Validation:
```bash
uv run pytest -q tests/unit/test_suricata_rules.py tests/unit/test_stix_extract.py
# ..  [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'suricata_rules|stix_extract'
# stix_extract    Extract indicators/observables/TTPs from STIX 2.1 JSON (native subset)
# suricata_rules  Parse Suricata rules into structured metadata (subset, native)
uv run python -m compileall src/intel/suricata_rules.py src/intel/stix_extract.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 23)

- `src/defense/iac_scan.py` - extended Checkov/KICS/Trivy-config-inspired rules (Dockerfile chmod 777, Terraform publicly_accessible, K8s readOnlyRootFilesystem/image:latest).
- `src/supplychain/dependency_audit.py` - extended manifest/lockfile hygiene (Trivy/Grype/Syft-adjacent): lockfile awareness, missing JS lockfile, loosely bounded deps, lockfile inventory.

Validation:
```bash
uv run pytest -q tests/unit/test_iac_scan.py tests/unit/test_iac_scan_extra.py tests/unit/test_dependency_audit.py tests/unit/test_dependency_audit_lockfile.py
# .....                                                                    [100%]
uv run python -m compileall src/defense/iac_scan.py src/supplychain/dependency_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 24)

- `src/foundations/__init__.py` - foundations package for cross-cutting adapters/utilities.
- `src/foundations/filetype.py` - native file type detection by magic bytes/extension (python-magic-inspired subset).
- `src/foundations/http_client.py` - unified HTTP client adapter (requests/httpx backend injectable).
- `src/mago/cli.py` - added `foundations` to TOOL_PACKAGES for discovery.

Validation:
```bash
uv run pytest -q tests/unit/test_filetype.py tests/unit/test_http_client.py
# ...                                                                      [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg filetype
# filetype  Detect file type by magic bytes/extension (python-magic-inspired subset)
uv run python -m compileall src/foundations src/mago/cli.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 25)

- `src/forensics/strings_extract.py` - static ASCII/UTF-16LE string extraction (FLOSS/strings-inspired subset).
- `src/forensics/binary_info.py` - extended with embedded signature scanning (Binwalk-inspired subset) alongside existing ELF/PE/magic/hash analysis.

Validation:
```bash
uv run pytest -q tests/unit/test_binary_info.py tests/unit/test_binary_info_embedded.py tests/unit/test_strings_extract.py
# ....                                                                     [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg 'strings_extract|binary_info'
# binary_info      Native binary/file metadata and format identification (Binwalk/Detect-It-Easy lite)
# strings_extract  Extract ASCII/UTF-16LE strings from files (FLOSS/strings-inspired subset)
uv run python -m compileall src/forensics/binary_info.py src/forensics/strings_extract.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 26)

- `src/osint/email/doc_metadata.py` - enhanced with native OOXML (docx/xlsx/pptx) and basic PDF metadata extraction (Metagoofil-inspired), keeping optional exiftool enhancement.
- `src/osint/email/__init__.py` - added package init so CLI discovery can find email OSINT tools.

Validation:
```bash
uv run pytest -q tests/unit/test_doc_metadata_native.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg doc_metadata
# doc_metadata  Extract metadata from documents (PDF, DOCX/XLSX/PPTX) — native + optional exiftool
uv run python -m compileall src/osint/email/doc_metadata.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 27)

- `src/web/security_headers.py` - extended shcheck-inspired audit with recommended cross-origin headers (COOP/CORP/COEP) and x-powered-by exposure finding.

Validation:
```bash
uv run pytest -q tests/unit/test_security_headers.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg security_headers
# security_headers  Audit HTTP security headers and server banner exposure
uv run python -m compileall src/web/security_headers.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 28)

- `src/web/page_extract.py` - single-page HTML intel extraction (links, emails, forms, scripts, meta, comments), Photon-inspired subset; reuses `url_extract`.

Validation:
```bash
uv run pytest -q tests/unit/test_page_extract.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg page_extract
# page_extract  Extract links/emails/forms/scripts/meta/comments from HTML (Photon-inspired subset)
uv run python -m compileall src/web/page_extract.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 29)

- `src/recon/dns_records.py` - common DNS record enumeration (A/AAAA/NS/MX/TXT/SOA/CNAME/CAA), DNSRecon/Fierce-inspired; no AXFR; injectable resolver.

Validation:
```bash
uv run pytest -q tests/unit/test_dns_records.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg dns_records
# dns_records  Enumerate common DNS records (DNSRecon/Fierce-inspired, no AXFR)
uv run python -m compileall src/recon/dns_records.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 30)

- `src/net/scan_parse.py` - native parser for Nmap XML and Masscan JSON scan outputs into normalized host/port findings (ingestion adapter, no scanner execution).

Validation:
```bash
uv run pytest -q tests/unit/test_scan_parse.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg scan_parse
# scan_parse  Parse Nmap XML or Masscan JSON outputs into normalized host/port findings
uv run python -m compileall src/net/scan_parse.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 31)

- `src/cloud/posture_audit.py` - ToolBase CLI wrapper over existing `cloud/posture/*` checks (Prowler/ScoutSuite/CloudMapper-inspired local config posture subset).

Validation:
```bash
uv run pytest -q tests/unit/test_posture_audit.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg posture_audit
# posture_audit  Audit local cloud config JSON for common misconfigurations (Prowler/ScoutSuite-inspired)
uv run python -m compileall src/cloud/posture_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 32)

- `src/forensics/binary_info.py` - extended PE parsing with section headers and Shannon entropy (PE-tree/Detect-It-Easy-inspired subset).

Validation:
```bash
uv run pytest -q tests/unit/test_binary_info.py tests/unit/test_binary_info_embedded.py tests/unit/test_binary_info_pe_sections.py
# .....                                                                    [100%]
uv run python -m compileall src/forensics/binary_info.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 33)

- `src/defense/sast/rules.py` - extended Bandit/Semgrep-inspired AST rules (os.system, weak hash md5/sha1, requests verify=False, tempfile.mktemp).
- `src/defense/sast_scan.py` - ToolBase CLI wrapper for Python AST SAST scan.

Validation:
```bash
uv run pytest -q tests/unit/test_python_sast.py tests/unit/test_python_sast_report.py tests/unit/test_sast_rules_extra.py
# ........                                                                 [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg sast_scan
# sast_scan  Python AST security scan (Bandit/Semgrep-inspired subset)
uv run python -m compileall src/defense/sast src/defense/sast_scan.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 34)

- `src/defense/secrets/rules.py` - extended Gitleaks/TruffleHog-inspired rules (Discord webhook, Telegram bot, Heroku, Mailgun, Firebase).
- `src/defense/secrets_scan.py` - ToolBase CLI wrapper for secret scanning.

Validation:
```bash
uv run pytest -q tests/unit/test_js_secrets.py tests/unit/test_secret_scanner_compat.py tests/unit/test_secrets_rules_expanded.py tests/unit/test_secret_scanner.py tests/unit/test_secrets_rules_extra.py
# .............                                                            [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg secrets_scan
# secrets_scan  Scan files for secrets/tokens/keys (Gitleaks/TruffleHog-inspired)
uv run python -m compileall src/defense/secrets src/defense/secrets_scan.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 35)

- `src/web/lfi_probe.py` - safe path traversal/LFI probe with benign canaries (web vuln/payloads-adjacent, bounded active check).

Validation:
```bash
uv run pytest -q tests/unit/test_lfi_probe.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg lfi_probe
# lfi_probe  Safe path traversal/LFI probe with benign canaries
uv run python -m compileall src/web/lfi_probe.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 36)

- `src/web/ssrf_probe.py` - bounded SSRF surface probe with safe canaries (no OOB), indicator-based (connection error leak, canary reflection, status/size delta).

Validation:
```bash
uv run pytest -q tests/unit/test_ssrf_probe.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg ssrf_probe
# ssrf_probe  Bounded SSRF surface probe with safe canaries (no OOB)
uv run python -m compileall src/web/ssrf_probe.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 37)

- `src/web/xxe_probe.py` - safe XXE entity expansion probe (benign internal entity reflection, no external fetch).

Validation:
```bash
uv run pytest -q tests/unit/test_xxe_probe.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg xxe_probe
# xxe_probe  Safe XXE entity expansion probe (benign entity reflection)
uv run python -m compileall src/web/xxe_probe.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 38)

- `src/supplychain/dep_confusion.py` - dependency confusion risk heuristics for manifests (supply chain subset).

Validation:
```bash
uv run pytest -q tests/unit/test_dep_confusion.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg dep_confusion
# dep_confusion  Dependency confusion risk heuristics for manifests
uv run python -m compileall src/supplychain/dep_confusion.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 39)

- `src/web/api_spec_discover.py` - OpenAPI/Swagger spec endpoint discovery, basic structure validation, and lightweight security-scheme analysis (missing auth, global security, basic/query-apikey).

Validation:
```bash
uv run pytest -q tests/unit/test_api_spec_discover.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg api_spec_discover
# api_spec_discover  Discover OpenAPI/Swagger spec endpoints
uv run python -m compileall src/web/api_spec_discover.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 40)

- `src/supplychain/vuln_match.py` - local package-advisory matching (Trivy/Grype-inspired subset), supports requirements/package.json/simple JSON inventory and advisory ranges.

Validation:
```bash
uv run pytest -q tests/unit/test_vuln_match.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg vuln_match
# vuln_match  Match package inventory against local advisory JSON (Trivy/Grype-inspired subset)
uv run python -m compileall src/supplychain/vuln_match.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 41)

- `src/net/cidr_info.py` - CIDR/subnet info utility using stdlib ipaddress (network foundation).

Validation:
```bash
uv run pytest -q tests/unit/test_cidr_info.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg cidr_info
# cidr_info  CIDR/subnet info (stdlib ipaddress)
uv run python -m compileall src/net/cidr_info.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 42)

- `src/web/har_parse.py` - HAR parser for normalized request/response ingestion (mitmproxy/Burp/ZAP boundary).

Validation:
```bash
uv run pytest -q tests/unit/test_har_parse.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg har_parse
# har_parse  Parse HAR files into normalized request/response entries
uv run python -m compileall src/web/har_parse.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 43)

- `src/web/verb_tamper.py` - HTTP verb tampering probe (compares method responses for potential auth/access bypass).

Validation:
```bash
uv run pytest -q tests/unit/test_verb_tamper.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg verb_tamper
# verb_tamper  HTTP verb tampering probe (auth/access bypass heuristic)
uv run python -m compileall src/web/verb_tamper.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 44)

- `src/web/crlf_probe.py` - safe CRLF/header injection probe with benign canary (web vuln hardening; payloads/Pocsuite3-adjacent subset).

Validation:
```bash
uv run pytest -q tests/unit/test_crlf_probe.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg crlf_probe
# crlf_probe  Safe CRLF/header injection probe with benign canary
uv run python -m compileall src/web/crlf_probe.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 45)

- `src/web/backup_discover.py` - bounded backup/config/dump exposure probes (dirsearch/gobuster-inspired subset, native).

Validation:
```bash
uv run pytest -q tests/unit/test_backup_discover.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg backup_discover
# backup_discover  Probe common backup/config/dump file exposures (bounded)
uv run python -m compileall src/web/backup_discover.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 46)

- `src/recon/rdap_lookup.py` - RDAP domain/IP lookup (structured WHOIS alternative, passive, injectable fetch; recon/OSINT native enhancement).

Validation:
```bash
uv run pytest -q tests/unit/test_rdap_lookup.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg rdap_lookup
# rdap_lookup  RDAP lookup for domain/IP (structured WHOIS, passive)
uv run python -m compileall src/recon/rdap_lookup.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 47)

- `src/web/http_probe.py` - HTTP/HTTPS liveness probe (status, title, content-length, redirects, final URL), httprobe/projectdiscovery-httpx-inspired subset; native, fetch-injectable.

Validation:
```bash
uv run pytest -q tests/unit/test_http_probe.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg http_probe
# http_probe  Probe HTTP/HTTPS liveness, status, title, redirects (httpx/httprobe-inspired)
uv run python -m compileall src/web/http_probe.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 48)

- `src/web/form_extract.py` - HTML form/action/method/input extraction (Photon/Recon-ng/web recon subset), stdlib parser, passive.

Validation:
```bash
uv run pytest -q tests/unit/test_form_extract.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg form_extract
# form_extract  Extract HTML forms/actions/methods/inputs (web recon subset)
uv run python -m compileall src/web/form_extract.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 49)

- `src/intel/defang.py` - IOC defang/refang utility (CTI workflow subset), stdlib, passive, `--refang` flag.

Validation:
```bash
uv run pytest -q tests/unit/test_defang.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg defang
# defang  Defang/refang IOCs for safe sharing (CTI workflow)
uv run python -m compileall src/intel/defang.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 50)

- `src/web/cache_audit.py` - HTTP cache header audit (Cache-Control/Pragma/Expires/Vary/Age/X-Cache), flags cacheable cookie responses and missing directives; passive, fetch-injectable.

Validation:
```bash
uv run pytest -q tests/unit/test_cache_audit.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg cache_audit
# cache_audit  Audit HTTP cache headers for common security issues
uv run python -m compileall src/web/cache_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 51)

- `src/core/mitre.py` - extended MITRE ATT&CK technique catalog/mappings for newly added modules (crlf/ssrf/xxe/lfi/verb_tamper/http_probe/form_extract/cache_audit/api_spec_discover/har_parse/rdap_lookup/defang/secrets_scan/sast_scan/vuln_match/dep_confusion etc.), added T1595/T1595.002/T1592/T1189/T1530/T1195.

Validation:
```bash
uv run pytest -q tests/unit/test_mitre_mappings.py
# .                                                                        [100%]
uv run python -m compileall src/core/mitre.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 52)

- `src/web/favicon_hash.py` - favicon fingerprint (MD5/SHA256/Shodan MMH3), MMH3 32-bit implemented natively; passive, fetch-injectable (recon/fingerprinting subset).

Validation:
```bash
uv run pytest -q tests/unit/test_favicon_hash.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg favicon_hash
# favicon_hash  Favicon hash fingerprint (MD5/SHA256/Shodan MMH3)
uv run python -m compileall src/web/favicon_hash.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 53)

- `src/web/redirect_chain.py` - HTTP redirect chain tracer (hops, final URL, cross-host/long-chain flags), passive, fetch-injectable.

Validation:
```bash
uv run pytest -q tests/unit/test_redirect_chain.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg redirect_chain
# redirect_chain  Trace HTTP redirect chain and flag cross-host redirects
uv run python -m compileall src/web/redirect_chain.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 54)

- `src/recon/email_permute.py` - email permutation generator from first/last/domain (OSINT/theHarvester-adjacent utility), passive, no network.

Validation:
```bash
uv run pytest -q tests/unit/test_email_permute.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg email_permute
# email_permute  Generate common email permutations from first/last/domain (OSINT)
uv run python -m compileall src/recon/email_permute.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 55)

- `src/net/ip_info.py` - IP address classification/normalization (stdlib ipaddress): private/global/loopback/multicast/reserved/link-local/reverse pointer.

Validation:
```bash
uv run pytest -q tests/unit/test_ip_info.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg ip_info
# ip_info  IP address classification and normalization (stdlib)
uv run python -m compileall src/net/ip_info.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 56)

- `src/intel/stix_bundle.py` - minimal STIX 2.1 bundle builder from IOC text/file (MISP/OpenCTI/MITRE CTI-adjacent subset), integrates with `intel.ioc.identifier`.

Validation:
```bash
uv run pytest -q tests/unit/test_stix_bundle.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg stix_bundle
# stix_bundle  Build minimal STIX 2.1 bundle from IOC text/file (native subset)
uv run python -m compileall src/intel/stix_bundle.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 57)

- `src/web/csrf_audit.py` - passive CSRF token presence audit for state-changing HTML forms, reuses `web.form_extract` (web security hardening).

Validation:
```bash
uv run pytest -q tests/unit/test_csrf_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg csrf_audit
# csrf_audit  Audit HTML forms for missing CSRF tokens (passive heuristic)
uv run python -m compileall src/web/csrf_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 58)

- `src/net/service_names.py` - common port-to-service name lookup (Nmap services-db inspired subset), native stdlib map, passive.

Validation:
```bash
uv run pytest -q tests/unit/test_service_names.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg service_names
# service_names  Lookup common port service names (Nmap services subset)
uv run python -m compileall src/net/service_names.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 59)

- `src/web/dir_listing.py` - open directory listing detection (passive web misconfig), signature-based, fetch-injectable.

Validation:
```bash
uv run pytest -q tests/unit/test_dir_listing.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg dir_listing
# dir_listing  Detect open directory listing (passive web misconfig check)
uv run python -m compileall src/web/dir_listing.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 60)

- `src/web/rate_limit_audit.py` - bounded active rate-limit header/status audit (max 10 requests), detects 429 and standard rate-limit headers.

Validation:
```bash
uv run pytest -q tests/unit/test_rate_limit_audit.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg rate_limit_audit
# rate_limit_audit  Bounded rate-limit header/status audit (max 10 requests)
uv run python -m compileall src/web/rate_limit_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 61)

- `src/foundations/target_normalize.py` - target normalization utility for pipelines (URL/domain/IP/CIDR), stdlib, passive, ToolBase/CLI.

Validation:
```bash
uv run pytest -q tests/unit/test_target_normalize.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg target_normalize
# target_normalize  Normalize targets (URL/domain/IP/CIDR) for pipelines
uv run python -m compileall src/foundations/target_normalize.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 62)

- `src/net/cidr_expand.py` - bounded CIDR expansion to host list (stdlib ipaddress), pipeline utility.

Validation:
```bash
uv run pytest -q tests/unit/test_cidr_expand.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg cidr_expand
# cidr_expand  Expand CIDR to host list (bounded, default 256 max 4096)
uv run python -m compileall src/net/cidr_expand.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 63)

- `src/web/password_audit.py` - passive audit of password forms (HTTP action/page, password input detection), reuses `web.form_extract`.

Validation:
```bash
uv run pytest -q tests/unit/test_password_audit.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg password_audit
# password_audit  Audit password forms for insecure submission (passive heuristic)
uv run python -m compileall src/web/password_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 64)

- `src/web/mixed_content_audit.py` - passive mixed-content audit for HTTPS pages (detects http:// subresource refs in src/href/action/data/poster).

Validation:
```bash
uv run pytest -q tests/unit/test_mixed_content_audit.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg mixed_content_audit
# mixed_content_audit  Detect http:// subresources on HTTPS pages (passive)
uv run python -m compileall src/web/mixed_content_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 65)

- `src/web/sri_audit.py` - passive Subresource Integrity audit for external scripts/styles missing `integrity` attribute.

Validation:
```bash
uv run pytest -q tests/unit/test_sri_audit.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg sri_audit
# sri_audit  Audit external scripts/styles for missing Subresource Integrity
uv run python -m compileall src/web/sri_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 66)

- `src/forensics/email_header_parse.py` - email header parser for phishing/forensics triage (stdlib email), extracts From/To/Subject/Received chain/Authentication-Results.

Validation:
```bash
uv run pytest -q tests/unit/test_email_header_parse.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg email_header_parse
# email_header_parse  Parse email headers for phishing/forensics triage
uv run python -m compileall src/forensics/email_header_parse.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 67)

- `src/web/https_redirect_audit.py` - passive audit for HTTP->HTTPS redirect and HSTS presence (fetch-injectable).

Validation:
```bash
uv run pytest -q tests/unit/test_https_redirect_audit.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg https_redirect_audit
# https_redirect_audit  Audit HTTP->HTTPS redirect and HSTS presence (passive)
uv run python -m compileall src/web/https_redirect_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 68)

- `src/web/js_harvest.py` - consolidated JS/text harvest: endpoints/URLs/params via `web.url_extract` + secrets via `defense.secrets.scanner` (SecretFinder/LinkFinder-inspired, native integration).

Validation:
```bash
uv run pytest -q tests/unit/test_js_harvest.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg js_harvest
# js_harvest  Extract endpoints and secrets from JS/text (SecretFinder/LinkFinder-inspired)
uv run python -m compileall src/web/js_harvest.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 69)

- `src/net/parse_ports.py` - port list/range parser utility (bounded, native), for scan/pipeline input handling.

Validation:
```bash
uv run pytest -q tests/unit/test_parse_ports.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg parse_ports
# parse_ports  Parse port list/ranges (e.g. 80,443,8000-8010)
uv run python -m compileall src/net/parse_ports.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 70)

- `src/supplychain/license_audit.py` - license metadata audit for package manifests (package.json/pyproject.toml/setup.cfg), Syft/Scorecard-adjacent subset.

Validation:
```bash
uv run pytest -q tests/unit/test_license_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg license_audit
# license_audit  Audit package manifests for license metadata (Syft/Scorecard-adjacent)
uv run python -m compileall src/supplychain/license_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 71)

- `src/recon/rdns_sweep.py` - bounded reverse DNS sweep over CIDR (DNSRecon/Fierce-adjacent), injectable resolver, reuses `recon.reverse_dns`.

Validation:
```bash
uv run pytest -q tests/unit/test_rdns_sweep.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg rdns_sweep
# rdns_sweep  Bounded reverse DNS sweep over CIDR (DNSRecon-adjacent)
uv run python -m compileall src/recon/rdns_sweep.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 72)

- `src/web/admin_discover.py` - bounded active probe for common admin/login/interface paths (dirsearch-adjacent subset).

Validation:
```bash
uv run pytest -q tests/unit/test_admin_discover.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg admin_discover
# admin_discover  Probe common admin/login paths (bounded active)
uv run python -m compileall src/web/admin_discover.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 73)

- `src/web/api_spec_discover.py` - extended to detect Swagger UI/Redoc/docs API UI endpoints (consolidation), in addition to OpenAPI/Swagger spec files.

Validation:
```bash
uv run pytest -q tests/unit/test_api_spec_discover.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg api_spec_discover
# api_spec_discover  Discover OpenAPI/Swagger spec and UI endpoints
uv run python -m compileall src/web/api_spec_discover.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 74)

- `src/web/error_disclosure.py` - passive detection of stack traces, SQL errors, debug markers, and path disclosure in HTTP responses.

Validation:
```bash
uv run pytest -q tests/unit/test_error_disclosure.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg error_disclosure
# error_disclosure  Detect verbose error/stack trace/path disclosure in responses
uv run python -m compileall src/web/error_disclosure.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 75)

- `src/net/cidr_match.py` - IP-in-CIDR scope matching utility (stdlib ipaddress), pipeline/filter support.

Validation:
```bash
uv run pytest -q tests/unit/test_cidr_match.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg cidr_match
# cidr_match  Check if IP belongs to any CIDR in a list (scope/pipeline utility)
uv run python -m compileall src/net/cidr_match.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 76)

- `src/web/alt_svc_audit.py` - passive Alt-Svc header audit (HTTP/2/3 advertisement detection).

Validation:
```bash
uv run pytest -q tests/unit/test_alt_svc_audit.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg alt_svc_audit
# alt_svc_audit  Audit Alt-Svc header for HTTP/2/3 advertisement (passive)
uv run python -m compileall src/web/alt_svc_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 77)

- `src/supplychain/vuln_match.py` - extended lockfile inventory parsing (package-lock.json v6/v7+, Pipfile.lock, poetry.lock) for local advisory matching (Trivy/Grype-inspired subset).

Validation:
```bash
uv run pytest -q tests/unit/test_vuln_match.py
# .....                                                                    [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg vuln_match
# vuln_match  Match package inventory against local advisory JSON (Trivy/Grype-inspired subset)
uv run python -m compileall src/supplychain/vuln_match.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 78)

- `src/recon/domain/_algorithms.py` - added dnstwist-inspired `tld_swap` permutation algorithm (common TLD alternatives) and registered in `ALGOS`.
- `tests/unit/test_domain_permutations.py` - added `test_tld_swap`.

Validation:
```bash
uv run pytest -q tests/unit/test_domain_permutations.py tests/unit/test_domain_permutations_edges.py
# ................                                                         [100%]
uv run python -m compileall src/recon/domain/_algorithms.py src/recon/domain/permutations.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 79)

- `src/web/csp_audit.py` - enhanced CSP audit with missing `base-uri`, `object-src`/`default-src` object restriction, and `form-action` checks (Mozilla Observatory/CSP-evaluator-adjacent hardening heuristics).

Validation:
```bash
uv run pytest -q tests/unit/test_csp_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg csp_audit
# csp_audit  Audit Content-Security-Policy header for common weaknesses
uv run python -m compileall src/web/csp_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 80)

- `src/web/git_exposure.py` - enhanced git-dumper-adjacent exposure detection with `.git/index` (DIRC magic), `.git/logs/HEAD`, and `.gitignore` probes; binary DIRC handling in probe.

Validation:
```bash
uv run pytest -q tests/unit/test_git_exposure.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg git_exposure
# git_exposure  Detect exposed VCS/config/API docs/sourcemap-adjacent sensitive files
uv run python -m compileall src/web/git_exposure.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 81)

- `src/recon/zone_transfer.py` - bounded active DNS AXFR zone transfer probe (DNSRecon/Fierce-adjacent). Injectable query function, NS resolution fallback, max 5 nameservers, structured findings.

Validation:
```bash
uv run pytest -q tests/unit/test_zone_transfer.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg zone_transfer
# zone_transfer  Attempt DNS AXFR zone transfer against nameservers (bounded active, DNSRecon/Fierce-adjacent)
uv run python -m compileall src/recon/zone_transfer.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 82)

- `src/web/html_comments.py` - passive HTML comment extraction with interesting-marker flagging (TODO/FIXME/secret/token/api key/debug/internal etc.), URL/file/text input; complements `page_extract` with a focused CLI tool.

Validation:
```bash
uv run pytest -q tests/unit/test_html_comments.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg html_comments
# html_comments  Extract HTML comments and flag interesting info-disclosure markers (passive)
uv run python -m compileall src/web/html_comments.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 83)

- `src/recon/dkim_check.py` - bounded passive DKIM selector presence check (common selectors, injectable resolver, DNSRecon-adjacent).

Validation:
```bash
uv run pytest -q tests/unit/test_dkim_check.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg dkim_check
# dkim_check  Check common DKIM selectors for a domain (bounded passive, DNSRecon-adjacent)
uv run python -m compileall src/recon/dkim_check.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 84)

- `src/supplychain/audit_parse.py` - native parser for pip-audit and npm-audit JSON reports into normalized findings (SCA pipeline ingestion, Trivy/Grype-adjacent report format handling).

Validation:
```bash
uv run pytest -q tests/unit/test_audit_parse.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg audit_parse
# audit_parse  Parse pip-audit/npm audit JSON reports into normalized findings
uv run python -m compileall src/supplychain/audit_parse.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 85)

- `src/intel/mitre_map.py` - CLI/ToolBase integration for MITRE ATT&CK lookups (tool->techniques, technique->tools, Navigator layer export) reusing `core.mitre`.

Validation:
```bash
uv run pytest -q tests/unit/test_mitre_map.py
# ...                                                                      [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg mitre_map
# mitre_map  Lookup MITRE ATT&CK mappings for tools/techniques or export Navigator layer
uv run python -m compileall src/intel/mitre_map.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 86)

- `src/supplychain/lockfile_inventory.py` - extracted reusable manifest/lockfile inventory parser (package.json, requirements, package-lock v6/v7, Pipfile.lock, poetry.lock) as ToolBase/CLI; `supplychain/vuln_match.py` now delegates to it (consolidation, no behavior change).

Validation:
```bash
uv run pytest -q tests/unit/test_vuln_match.py tests/unit/test_lockfile_inventory.py
# ......                                                                   [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg lockfile_inventory
# lockfile_inventory  Parse manifests/lockfiles into normalized package inventory
uv run python -m compileall src/supplychain/lockfile_inventory.py src/supplychain/vuln_match.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 87)

- `src/web/graphql_audit.py` - added safe field-suggestion check (graphql-cop-inspired), detects "Did you mean"/suggestions leakage.

Validation:
```bash
uv run pytest -q tests/unit/test_graphql_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg graphql_audit
# graphql_audit  Safe GraphQL security audit checks (introspection, batching, GET, verbosity)
uv run python -m compileall src/web/graphql_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 88)

- `src/intel/ioc_export.py` - extract and export IOCs as CSV or JSONL for intel pipeline integration (MISP/OpenCTI-adjacent subset), reuses `intel.ioc_extract`.

Validation:
```bash
uv run pytest -q tests/unit/test_ioc_export.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg ioc_export
# ioc_export  Extract and export IOCs as CSV or JSONL (pipeline integration)
uv run python -m compileall src/intel/ioc_export.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 89)

- `src/web/url_normalize.py` - URL normalization, dedupe and filtering (lowercase scheme/host, default port removal, query sort, fragment strip, domain/scheme filter), URLess-adjacent subset.

Validation:
```bash
uv run pytest -q tests/unit/test_url_normalize.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg url_normalize
# url_normalize  Normalize, dedupe and filter URLs (URLess-adjacent subset)
uv run python -m compileall src/web/url_normalize.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 90)

- `src/forensics/archive_inspect.py` - safe zip/tar archive inspection (no extraction): entry metadata, zip-slip/path traversal, null-byte, suspicious extensions, link entries.

Validation:
```bash
uv run pytest -q tests/unit/test_archive_inspect.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg archive_inspect
# archive_inspect  Safely inspect zip/tar archives for zip-slip, links, and suspicious entries (no extraction)
uv run python -m compileall src/forensics/archive_inspect.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 91)

- `src/recon/spf_dmarc_check.py` - bounded passive SPF/DMARC DNS record check with weak/missing policy findings (DNSRecon/theHarvester-adjacent), injectable resolver.

Validation:
```bash
uv run pytest -q tests/unit/test_spf_dmarc_check.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg spf_dmarc_check
# spf_dmarc_check  Check SPF/DMARC DNS records and flag weak/missing policies (passive)
uv run python -m compileall src/recon/spf_dmarc_check.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 92)

- `src/web/auth_audit.py` - passive HTTP authentication surface audit (WWW-Authenticate scheme/realm, Basic-over-HTTP and Basic-auth findings).

Validation:
```bash
uv run pytest -q tests/unit/test_auth_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg auth_audit
# auth_audit  Audit HTTP authentication headers/schemes (passive)
uv run python -m compileall src/web/auth_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 93)

- `src/web/trace_probe.py` - bounded active HTTP TRACE probe (XST/trace exposure heuristic), injectable fetch, structured findings.

Validation:
```bash
uv run pytest -q tests/unit/test_trace_probe.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg trace_probe
# trace_probe  Probe HTTP TRACE method for XST/trace exposure (bounded active)
uv run python -m compileall src/web/trace_probe.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 94)

- `src/defense/secrets/rules.py` - added high-confidence secret patterns (Mailchimp, New Relic NRAK, DigitalOcean PAT/OAuth) inspired by Gitleaks/TruffleHog rule sets.

Validation:
```bash
uv run pytest -q tests/unit/test_secret_scanner.py tests/unit/test_secret_scanner_compat.py tests/unit/test_secrets_rules_expanded.py tests/unit/test_secrets_rules_extra.py tests/unit/test_js_secrets.py
# .............                                                            [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg secrets_scan
# secrets_scan  Scan files for secrets/tokens/keys (Gitleaks/TruffleHog-inspired)
uv run python -m compileall src/defense/secrets/rules.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 95)

- `src/web/crossdomain_audit.py` - passive audit of legacy `crossdomain.xml` and `clientaccesspolicy.xml` (wildcard/permissive allow-access-from detection).

Validation:
```bash
uv run pytest -q tests/unit/test_crossdomain_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg crossdomain_audit
# crossdomain_audit  Audit legacy crossdomain.xml/clientaccesspolicy.xml for wildcard access
uv run python -m compileall src/web/crossdomain_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 96)

- `src/web/etag_audit.py` - passive ETag header audit (inode-leak format heuristic and weak validator detection).

Validation:
```bash
uv run pytest -q tests/unit/test_etag_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg etag_audit
# etag_audit  Audit ETag header for inode leak / weak validator signals (passive)
uv run python -m compileall src/web/etag_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 97)

- `src/web/csp_audit.py` - added `Content-Security-Policy-Report-Only` detection; flags "Only report-only CSP" when no enforcing CSP present; returns report-only fields.

Validation:
```bash
uv run pytest -q tests/unit/test_csp_audit.py
# ...                                                                      [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg csp_audit
# csp_audit  Audit Content-Security-Policy header for common weaknesses
uv run python -m compileall src/web/csp_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 98)

- `src/web/permissions_policy_audit.py` - passive Permissions-Policy/Feature-Policy audit (missing header, wildcard allow on sensitive features).

Validation:
```bash
uv run pytest -q tests/unit/test_permissions_policy_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg permissions_policy_audit
# permissions_policy_audit  Audit Permissions-Policy/Feature-Policy for missing or overly permissive rules
uv run python -m compileall src/web/permissions_policy_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 99)

- `src/web/security_headers.py` - added header value-quality checks (shcheck/Observatory-adjacent): `referrer-policy` unsafe-url, `x-content-type-options` not nosniff, short HSTS `max-age`, deprecated `X-Frame-Options ALLOW-FROM`; returns `value_findings`.

Validation:
```bash
uv run pytest -q tests/unit/test_security_headers.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg security_headers
# security_headers  Audit HTTP security headers and server banner exposure
uv run python -m compileall src/web/security_headers.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 100)

- `src/web/host_header_audit.py` - bounded active Host/X-Forwarded-Host reflection audit (canary reflection in body/location), injectable fetch, structured findings (web scanner hardening/vuln-signal subset).

Validation:
```bash
uv run pytest -q tests/unit/test_host_header_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg host_header_audit
# host_header_audit  Bounded active check for Host/X-Forwarded-Host reflection (passive signal only)
uv run python -m compileall src/web/host_header_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 101)

- `src/web/payload_bank.py` - extended sanitized detection payload bank with PayloadsAllTheThings-inspired categories: `ssrf`, `xxe`, `crlf`, `lfi`, `jwt`, `header_injection` (benign canaries only, no destructive payloads).

Validation:
```bash
uv run pytest -q tests/unit/test_payload_bank.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg payload_bank
# payload_bank  List curated detection payloads by category (sanitized, PayloadsAllTheThings/foospidy-inspired)
uv run python -m compileall src/web/payload_bank.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 102)

- `src/recon/srv_enum.py` - bounded SRV record enumeration for common service names (DNSRecon/Fierce-adjacent), injectable resolver, structured findings.

Validation:
```bash
uv run pytest -q tests/unit/test_srv_enum.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg srv_enum
# srv_enum  Enumerate common SRV records for a domain (DNSRecon/Fierce-adjacent, bounded)
uv run python -m compileall src/recon/srv_enum.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 103)

- `src/forensics/binary_info.py` - added native Mach-O header parsing (cpu type, filetype, ncmds, flags, endian/bits) to existing ELF/PE/magic/embedded-signature analysis (Detect-It-Easy/Binwalk-adjacent binary triage).

Validation:
```bash
uv run pytest -q tests/unit/test_binary_info.py
# ...                                                                      [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg binary_info
# binary_info  Native binary/file metadata and format identification (Binwalk/Detect-It-Easy lite)
uv run python -m compileall src/forensics/binary_info.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 104)

- `src/recon/commoncrawl_urls.py` - passive Common Crawl CDX URL harvesting (Waymore/gau-adjacent), collinfo index discovery, fetch-injectable, bounded limit, structured output.

Validation:
```bash
uv run pytest -q tests/unit/test_commoncrawl_urls.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg commoncrawl_urls
# commoncrawl_urls  Harvest URLs from Common Crawl CDX for a domain (Waymore/gau-adjacent)
uv run python -m compileall src/recon/commoncrawl_urls.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 105)

- `src/intel/ioc/rules.py` - added pyWhat-inspired identifiers: `uuid`, `mac_address`, `btc_address`, `eth_address`, `sha512`.
- `tests/unit/test_ioc_identifier.py` - added 4 tests for new identifier types; existing 15 tests preserved.

Validation:
```bash
uv run python -m compileall src/intel/ioc/rules.py -q
# (sem saída, sucesso)

uv run pytest -q tests/unit/test_ioc_identifier_schema.py
# ..                                                                       [100%]

uv run pytest -q tests/unit/test_ioc_identifier.py
# ...................                                                      [100%]
```


## Implemented in this session (batch 106)

- `src/intel/cve_lookup.py` - enhanced CVE extraction/lookup with optional live CIRCL enrichment (`--fetch`), injectable fetch preserved, structured summary/cvss/references/error output (threat-intel enrichment subset).

Validation:
```bash
uv run pytest -q tests/unit/test_cve_lookup.py
# ...                                                                      [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg cve_lookup
# cve_lookup  Extract/normalize CVE IDs; optional live lookup via CIRCL (--fetch)
uv run python -m compileall src/intel/cve_lookup.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 107)

- `src/osint/email/mx_check.py` - passive MX record check for domain/email deliverability signal (theHarvester-adjacent email OSINT enrichment), injectable resolver, structured findings.

Validation:
```bash
uv run pytest -q tests/unit/test_mx_check.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg mx_check
# mx_check  Check MX records for a domain (email deliverability signal, passive DNS)
uv run python -m compileall src/osint/email/mx_check.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 108)

- `src/web/cms_detect.py` - enhanced CMS detection with optional bounded active probes (droopescan-inspired: wp-login/wp-content/Drupal CHANGELOG/Joomla admin/Magento static), `--active` flag, fetch-injectable.

Validation:
```bash
uv run pytest -q tests/unit/test_cms_detect.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg cms_detect
# cms_detect  Detect CMS/framework technologies from passive signatures and optional bounded active probes (droopescan-inspired)
uv run python -m compileall src/web/cms_detect.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 109)

- `src/web/param_discover.py` - enhanced Arjun-inspired parameter discovery with bounded active POST probing (`--post`), flexible fetch handling (`method/data` kwargs), preserved passive behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_param_discover.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg param_discover
# param_discover  Discover HTTP parameters from HTML/JS and optional safe active probing (GET/POST)
uv run python -m compileall src/web/param_discover.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 110)

- `src/web/tech_fingerprint.py` - enhanced WhatWeb-inspired fingerprinting: more signatures (IIS/OpenResty/LiteSpeed/Varnish/Java/jQuery/Bootstrap), cookie-aware detection, `fingerprint_target` fetch-injectable helper, preserved `fingerprint_headers_body` API.

Validation:
```bash
uv run pytest -q tests/unit/test_tech_fingerprint.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg tech_fingerprint
# tech_fingerprint  Fingerprint web technologies from HTTP headers/body/cookies (WhatWeb-inspired)
uv run python -m compileall src/web/tech_fingerprint.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 111)

- `src/web/waf_detect.py` - expanded passive WAF/CDN signature coverage (CloudFront, DataDome, PerimeterX, Wordfence); cleaned AWS ELB/ALB x-amz-cf-id overlap.

Validation:
```bash
uv run pytest -q tests/unit/test_waf_detect.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg waf_detect
# waf_detect  Detect WAF/CDN protections from passive HTTP response signatures
uv run python -m compileall src/web/waf_detect.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 112)

- `src/web/js_lib_detect.py` - passive JS library/version detection from HTML/script references (WhatWeb-adjacent), fetch-injectable, structured output.

Validation:
```bash
uv run pytest -q tests/unit/test_js_lib_detect.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg js_lib_detect
# js_lib_detect  Detect JS libraries and versions from HTML/script references (passive)
uv run python -m compileall src/web/js_lib_detect.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 113)

- `src/recon/caa_check.py` - passive CAA DNS record check with missing/issuewild findings (DNSRecon-adjacent hygiene), injectable resolver, structured output.

Validation:
```bash
uv run pytest -q tests/unit/test_caa_check.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg caa_check
# caa_check  Check CAA DNS records for certificate issuance policy (passive)
uv run python -m compileall src/recon/caa_check.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 114)

- `src/web/sqli_probe.py` - native bounded active SQLi error-based probe (sqlmap-inspired detection subset): small payload set, DB error signatures, baseline diff, injectable fetch, no extraction/exploitation.

Validation:
```bash
uv run pytest -q tests/unit/test_sqli_probe.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg sqli_probe
# sqli_probe  Safe SQL injection error-based probe (sqlmap-inspired, bounded active)
uv run python -m compileall src/web/sqli_probe.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 115)

- `src/web/xss_probe.py` - enhanced XSStrike-inspired reflected XSS probe with `unescaped` indicator (payload reflected raw in response), preserving bounded active behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_xss_probe.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg xss_probe
# xss_probe  Safe reflected XSS probe with basic context detection
uv run python -m compileall src/web/xss_probe.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 116)

- `src/web/robots_sitemap.py` - enhanced robots/sitemap discovery with `sensitive_paths` flagging (admin/backup/config/.env/.git etc.) for recon triage (Photon/dirsearch-adjacent).

Validation:
```bash
uv run pytest -q tests/unit/test_robots_sitemap.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg robots_sitemap
# robots_sitemap  Fetch and parse robots.txt and sitemap.xml for discovery paths
uv run python -m compileall src/web/robots_sitemap.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 117)

- `src/recon/dnssec_check.py` - passive DNSSEC presence check (DNSKEY/DS), injectable resolver, structured findings (DNSRecon-adjacent hygiene).

Validation:
```bash
uv run pytest -q tests/unit/test_dnssec_check.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg dnssec_check
# dnssec_check  Check DNSSEC presence (DNSKEY/DS records, passive)
uv run python -m compileall src/recon/dnssec_check.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 118)

- `src/forensics/entropy.py` - native Shannon entropy analysis with chunk-level high-entropy flagging (Binwalk/Detect-It-Easy-adjacent packed/encrypted indicator), injectable file path, structured output, `ToolBase`/CLI.

Validation:
```bash
uv run pytest -q tests/unit/test_entropy.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg entropy
# entropy  Compute file Shannon entropy and flag high-entropy chunks (packed/encrypted indicator)
uv run python -m compileall src/forensics/entropy.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 119)

- `src/recon/mta_sts_check.py` - passive MTA-STS DNS TXT check (`_mta-sts.<domain>`, v=STSv1) with structured findings (DNSRecon-adjacent email transport hygiene), injectable resolver.

Validation:
```bash
uv run pytest -q tests/unit/test_mta_sts_check.py
# ...                                                                      [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg mta_sts_check
# mta_sts_check  Check MTA-STS DNS TXT record for email transport security policy (passive)
uv run python -m compileall src/recon/mta_sts_check.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 120)

- `src/intel/yara_lite.py` - native minimal YARA-like string matcher (subset: text/hex strings, nocase, any/all/simple and-or conditions; no libyara dependency). YARA-Rules/rules-adjacent local scanning primitive.

Validation:
```bash
uv run pytest -q tests/unit/test_yara_lite.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg yara_lite
# yara_lite  Minimal native YARA-like string matcher (subset, no libyara)
uv run python -m compileall src/intel/yara_lite.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 121)

- `src/intel/ioc_match.py` - native IOC indicator matching against text/files (Maltrail-adjacent subset): load indicators from file/CSV, normalize, report hits; no external feeds required.

Validation:
```bash
uv run pytest -q tests/unit/test_ioc_match.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg ioc_match
# ioc_match  Match IOC indicators against text or file content (native, no external feeds)
uv run python -m compileall src/intel/ioc_match.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 122)

- `src/web/backup_discover.py` - consolidated backup discovery: known sensitive paths + extension variant probing (`--variants=`), content-type soft-404 guard, bounded concurrency, fetch-injectable. Removed duplicate `web/backup_finder.py` (compat alias `find_backups` kept in backup_discover).

Validation:
```bash
uv run pytest -q tests/unit/test_backup_discover.py tests/unit/test_backup_finder.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg backup
# backup_discover  Probe common backup/config/dump file exposures and variants (bounded)
uv run python -m compileall src/web/backup_discover.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 129)

- Consolidation: removed duplicate `src/web/host_header_injection.py` + `tests/unit/test_host_header_injection.py`; canonical `src/web/host_header_audit.py` (batch 100, superset) retained. Map batch 16 entry removed.

Validation:
```bash
uv run pytest -q tests/unit/test_host_header_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg host_header
# host_header_audit  Bounded active check for Host/X-Forwarded-Host reflection (passive signal only)
uv run python -m compileall src/web/host_header_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 130)

- `src/recon/subdomain_aggregate.py` - native passive subdomain aggregation consolidating crt.sh/CommonCrawl/Wayback (Sublist3r/Subfinder-adjacent), fetch-injectable, deduped, per-source breakdown.

Validation:
```bash
uv run pytest -q tests/unit/test_subdomain_aggregate.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg subdomain_aggregate
# subdomain_aggregate  Aggregate passive subdomains from crt.sh/CommonCrawl/Wayback (Sublist3r/Subfinder-adjacent)
uv run python -m compileall src/recon/subdomain_aggregate.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 131)

- Map/evidence reconciliation: HostHunter marked ADDED/PARTIAL via existing `web/vhost_discover.py` (Host-header baseline diff, bounded, fetch-injectable). Verified with existing tests.

Validation:
```bash
uv run pytest -q tests/unit/test_vhost_discover.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg vhost_discover
# vhost_discover  Discover virtual hosts by Host-header probing and baseline comparison
uv run python -m compileall src/web/vhost_discover.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 132)

- `src/recon/email_security_audit.py` - consolidated email/DNS security posture audit orchestrating SPF/DMARC/DKIM/MTA-STS/CAA/DNSSEC native checks (DNSRecon/theHarvester-adjacent), injectable resolver, normalized findings/score.

Validation:
```bash
uv run pytest -q tests/unit/test_email_security_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg email_security_audit
# email_security_audit  Consolidated email/DNS security posture audit (SPF/DMARC/DKIM/MTA-STS/CAA/DNSSEC)
uv run python -m compileall src/recon/email_security_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 133)

- `src/web/api_spec_discover.py` - enhanced OpenAPI/Swagger discovery with lightweight native security analysis (missing securitySchemes, no global security, HTTP Basic, API key in query).

Validation:
```bash
uv run pytest -q tests/unit/test_api_spec_discover.py
# ...                                                                      [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg api_spec_discover
# api_spec_discover  Discover OpenAPI/Swagger spec and UI endpoints
uv run python -m compileall src/web/api_spec_discover.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 134)

- `src/web/cms_detect.py` - expanded droopescan-inspired bounded active probes (Ghost/Liferay/SharePoint) while preserving passive behavior and existing tests.

Validation:
```bash
uv run pytest -q tests/unit/test_cms_detect.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg cms_detect
# cms_detect  Detect CMS/framework technologies from passive signatures and optional bounded active probes (droopescan-inspired)
uv run python -m compileall src/web/cms_detect.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 135)

- `src/web/upload_audit.py` - passive file upload surface audit (input type=file): flags missing CSRF hint, missing multipart enctype, GET method, missing accept restriction. Fetch-injectable, ToolBase/CLI.

Validation:
```bash
uv run pytest -q tests/unit/test_upload_audit.py
# ..                                                                       [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg upload_audit
# upload_audit  Passive audit of file upload forms (CSRF/enctype/accept/method heuristics)
uv run python -m compileall src/web/upload_audit.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 136)

- `src/defense/log_analyzer.py` - modernized to ToolBase/CLI (backward-compat main preserved), using existing `log_analyzer_logic.py` (nginx combined parse, scanner UA/fuzzing/rate/enum/error heuristics, MITRE mapping). Maltrail-adjacent defensive log analysis.

Validation:
```bash
uv run pytest -q tests/unit/test_log_analyzer.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg log_analyzer
# log_analyzer  Analyze HTTP access logs for scanner/fuzzing/attack patterns (nginx combined format)
uv run python -m compileall src/defense/log_analyzer.py src/defense/log_analyzer_core.py src/defense/log_analyzer_logic.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 137)

- `src/recon/dns_cache_snoop.py` - bounded active DNS cache snooping check via non-recursive queries (DNSRecon-adjacent), injectable query function, structured findings.

Validation:
```bash
uv run pytest -q tests/unit/test_dns_cache_snoop.py
# .                                                                        [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg dns_cache_snoop
# dns_cache_snoop  Check DNS resolver for cache snooping via non-recursive queries (bounded active)
uv run python -m compileall src/recon/dns_cache_snoop.py -q
# (sem saída, sucesso)
```


## Implemented in this session (batch 138)

- `src/recon/username_hunt.py` - CLI-discoverable ToolBase wrapper for username enumeration (Maigret/Sherlock-adjacent, passive, local manifest, no remote fetch).
- `src/recon/enum/username_hunt_core.py` - expanded built-in manifest (36 platforms) with Sherlock/Maigret-style detection fields (`errorType`, `errorMsg`, `regexCheck`, `request_method`, `isNSFW`) preserved in `load_manifest`.

Validation:
```bash
uv run pytest -q tests/unit/test_username_hunt_sherlock_schema.py tests/unit/test_username_hunt_v2.py tests/unit/test_username_manifest.py tests/unit/test_username_hunt_tool.py
# .....                                                                    [100%]
PYTHONPATH=src uv run python -m mago.cli list | rg username_hunt
# username_hunt  Hunt username across platforms using local manifest (Maigret/Sherlock-adjacent, passive)
uv run python -m compileall src/recon/username_hunt.py src/recon/enum/username_hunt_core.py -q
# (sem saída, sucesso)
```

## Next Incremental Batches

1. **Recon depth**: DNS bruteforce/permutation integration, passive source registry, resolver validation, ASN/BGP enrichment consolidation.
2. **Web depth**: vhost discovery, smuggling safe checks, sourcemap extraction, GraphQL audit/introspection, SSTI/CMDi/NoSQLi safe detectors.
3. **Secrets/SAST/SCA**: git-history scan CLI, entropy tuning, SARIF output, Semgrep/Bandit rule coverage expansion, SBOM generation.
4. **Network/Forensics**: pcap flow extraction, protocol fingerprints, binary metadata/PE-ELF parser, YARA optional integration.
5. **Cloud/Threat Intel**: IaC rule packs, cloud posture normalization, Sigma/YARA rule ingestion, STIX/MITRE mapping pipelines.

## Refactor batch (repo-wide clean code pass)

- `src/mago/cli.py` - refatorado: `ScriptToolAdapter`, discovery separado (ToolBase/script), normalização de resultado, emissão canônica via `emit_result`; contrato `list/run/RESULT_JSON` preservado.
- `src/recon/url/wayback_params.py` - modernizado para `ToolBase/ToolMeta/ToolResult`, fetch CDX injetável, validação/normalização de domínio, flags bounded (`--limit`, `--placeholder`), saída estruturada.
- **Repo-wide**: `uv run ruff check src --fix/--unsafe-fixes` + correções manuais; `ruff check src` limpo. Limpezas de imports, exceções suprimidas com `contextlib.suppress`, simplificação de condicionais, remoção de atribuições inúteis, renome de variáveis ambíguas, pequenos ajustes de estilo/segurança de lint.

Validation:
```bash
uv run ruff check src
# All checks passed!
uv run python -m compileall src -q
# (sem saída)
uv run pytest -q tests/unit/test_cli.py tests/unit/test_wayback_params.py tests/unit/test_wayback_params_edges.py tests/unit/test_url_extract.py tests/unit/test_url_normalize.py tests/unit/test_wayback_urls.py tests/unit/test_defang.py tests/unit/test_dns_cache_snoop.py tests/unit/test_dependency_audit.py tests/unit/test_vuln_match.py tests/unit/test_email_permute.py tests/unit/test_username_hunt_v2.py
# 23 passed
```

## Core refactor (production-grade pass, batches 1-4)

Consolidated the shared runtime into canonical modules and removed every
compatibility shim. All call sites now import the canonical paths.

- `src/core/contracts.py` - canonical `ToolBase`/`ToolMeta`/`ToolResult`/`resolve_tier`; emits through `core.output.emit_result`.
- `src/core/output.py` - canonical `RESULT_JSON` envelope/emitter, atomic file writes, score clamping.
- `src/core/errors.py` - typed error classification, injectable-sleep retry, circuit breaker.
- `src/core/config.py` - typed `Settings` snapshot, env helpers, shared timeout constants.
- `src/core/logging.py` - structured `ToolLogger` (JSON-lines, lazy file sink, context manager).
- `src/core/process.py` - `find_binary`/`run_process`/`run_cmd`, always `shell=False`, `ProcessResult`.
- `src/core/http/client.py` - requests-backed `HTTPClient` + `fetch_json/text/headers/status`, URL scheme validation, bounded retries, `fetch_json_detailed` for `_status`/`_error`.
- `src/core/http/proxy.py` - lazy, cached proxy reachability (`MAGO_PROXY_PROBE=0` bypass).
- `src/core/opsec/http.py` - Tor-only OPSEC HTTP helpers (`opsec_curl`, `opsec_get_json`, `verify_tor`).
- Removed: `core/base.py`, `core/utils/*`, `core/http_client.py`, `foundations/http_client.py`, `tools/_lib.py`, `web/_core.py`, `web/typosquat/supply_chain_audit_logic.py`, `web/typosquat/supply_chain_audit_typosquat.py` (duplicated implementations).
- Security: `recon/ip_osint_logic.py` and `recon/temporal_osint.py` no longer build shell/piped command strings; `osint/email/doc_metadata.py` passes `exiftool` an argument list; `whois_core`/`dns_core`/supply-chain audit use the shared HTTP client with URL quoting.

Validation:
```bash
uv run ruff check src tests
# All checks passed!
uv run mypy
# Success: no issues found in 31 source files
uv run pytest -q
# 100% passed
PYTHONPATH=src uv run python -m mago.cli list | wc -l
# 215
```

## CLI registry split (batch 5)

- `src/mago/registry.py` - discovery (`ToolBase` + script modules) and signature-based invocation moved out of `cli.py`. Entry points are matched with `inspect.signature` instead of catching `TypeError`, so real errors are no longer masked.
- `src/mago/cli.py` - thin argparse front end (`list`/`run`), canonical `RESULT_JSON` emission preserved.
- `tests/unit/test_mago_registry.py` - invocation precedence, argument matching, result normalization.

Validation:
```bash
uv run pytest -q tests/unit/test_mago_registry.py tests/unit/test_cli.py
# 15 passed
uv run ruff check src tests && uv run mypy
# All checks passed! / Success: no issues found in 32 source files
```

## HTTP/process consolidation (batch 6)

- `core.http.client` - added `HTTPResult` + `HTTPClient.request_raw` (status, headers, body, final URL, transport error) for callers that need one request.
- Routed remaining hand-rolled urllib helpers through the shared client: `cloud/_http`, `intel/_http`, `recon/email_services`, `recon/domain/crtsh_source`, `recon/enum/subdomain_crtsh`, `recon/enum/username_hunt_core`, `recon/crtsh/crtsh`, `osint/overpass_queries`, `osint/traffic_cameras_core`, `osint/github_dork`, `net/shodan_api`, `web/web_probe`, `web/js_secrets`, `osint/_core`.
- Removed `recon/enum/subdomain_enum_fallback.py` (byte-for-byte duplicate of `subdomain_crtsh.py`); CLI tool count 215 -> 214.
- Replaced `datetime.utcnow()` with timezone-aware `datetime.now(UTC)` in touched modules.
- Bounded Overpass 429 retry to a single retry instead of unbounded recursion.

Validation:
```bash
uv run ruff check src tests && uv run mypy
# All checks passed! / Success: no issues found in 32 source files
uv run pytest -q
# passed
```

## Process/HTTP cleanup (batch 7)

- `core.process.run_process` / `run_cmd` - added optional `cwd`, `env`, `check` (argv-only, `shell=False` preserved). `run_process` raises `ProcessError` on non-zero when `check=True`.
- Migrated direct `subprocess.run`/curl shell-outs to `core.process` or `core.http.client` in: `defense/log_analyzer_logic`, `defense/secrets/scanner`, `defense/commit_leak_scanner_logic`, `defense/commit_leak_scanner` (key validation now uses HTTP client, no shell), `web/subdomain_takeover`, `web/exif_deep`, `osint/email/gravatar_deep`, `recon/bgp/bgp_baseline`, `defense/anti_forensics`, `osint/overpass_cameras`, `intel/feeds/vulners_search`.
- Migrated remaining `urllib.request` POST in `osint/_sources.py` (IntelX) to `fetch_json_detailed`.

Validation:
```bash
uv run ruff check src tests && uv run mypy
# All checks passed! / Success: no issues found in 32 source files
uv run pytest -q
# passed (exit 0)
PYTHONPATH=src uv run python -m mago.cli list | wc -l
# 214
uv run python -m compileall src -q
# clean
```

## Core boundary hardening (batch 8)

- `core.http.client` - narrowed transport/default exception catches to explicit request/transport/value errors (`requests.RequestException`, `HTTPClientError`, `OSError`, `ValueError`, plus `JSONDecodeError` where appropriate) instead of blanket `except Exception` in safe-default helpers.
- `core.http.protocol` - narrowed header decode catch to `UnicodeDecodeError`/`LookupError`.
- `tests/unit/test_core_process.py` - added coverage for `run_process(check=True, cwd=..., env=...)`.

Validation:
```bash
uv run ruff check src tests && uv run mypy
# All checks passed! / Success: no issues found in 32 source files
uv run pytest -q
# passed (exit 0)
```

## Hygiene follow-up (batch 9)

- Replaced remaining `datetime.utcnow()` usages with timezone-aware `datetime.now(UTC)` in `recon/dns/passive_dns_history.py`, `recon/email_osint.py`, `recon/whois/whois_osint.py`, `web/oauth/oauth_redirect_validator_logic.py`, `web/oidc_trust_mapper_core.py`.
- Removed dead broad try/except around `fetch_json` in `osint/email/gravatar_deep.py` (function already returns safe defaults).

Validation:
```bash
uv run ruff check src tests && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 10)

- `core.store.StateStore` - SQLite-backed checkpoint/run state (`cache/state.db`) for resumable long-running scans.
- `net.udp_scan` - native UDP probe tool (open/open|filtered/closed) with service payloads and bounded concurrency.
- `recon.dns_permute` - native DNS permutation generation + optional resolution with wildcard IP filtering.
- `net.packet.pcap` - extended parser to support pcapng + basic loopback/raw-ip handling.
- `net.pcap_summary` - CLI tool to parse PCAP/PCAPNG and summarize protocols, talkers, DNS queries, HTTP hosts, TLS SNI.

Validation:
```bash
uv run ruff check src tests && uv run mypy
# All checks passed! / Success: no issues found in 33 source files
uv run pytest -q
# passed (exit 0)
PYTHONPATH=src uv run python -m mago.cli list | rg "udp_scan|dns_permute|pcap_summary"
# tools discovered
```

## Capability expansion (batch 11)

- `net.service_detect` - native banner+port heuristic service/product/version detection (CLI tool).
- `recon.wildcard_detect` - standalone wildcard DNS detection CLI tool using existing resolver probes.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
PYTHONPATH=src uv run python -m mago.cli list | rg "service_detect|wildcard_detect"
# tools discovered
```

## Capability expansion (batch 12)

- `core.rate_limit.RateLimiter` - thread-safe rate limiter (ops/sec) integrated into `core.http.client.HTTPClient`.
- `core.async_exec` - bounded async gather helper (`gather_limited` / `run_async`) for concurrent IO.
- `core.http.client.request_detailed` - structured request/response analysis (status, headers, cookies, redirect chain, timing, body metadata, TLS signal).
- `web.http_request` - native HTTP request engine CLI tool; supports single request and async batch mode (`--url=` + `--concurrency=`) with rate limiting.
- `web.exploit_validate` - controlled vuln confirmation (safe PoC validation) requiring explicit `--authorized` and `--scope-confirm=<host>` before active probe execution; supports xss/sqli/open_redirect/ssrf/ssti.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
PYTHONPATH=src uv run python -m mago.cli list | rg "http_request|exploit_validate"
# tools discovered
```

## Capability expansion (batch 13)

- `recon.dns_bruteforce` - wired `StateStore` checkpoint/resume (`--checkpoint=`): persists completed words/found results, skips completed work on resume, marks run done.
- `web.exploit_validate` - extended controlled confirmation coverage to `cmdi`, `lfi`, `nosqli` (still gated by `--authorized` + `--scope-confirm`).

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
uv run pytest -q tests/unit/test_dns_bruteforce_checkpoint.py tests/unit/test_exploit_validate.py
# pass
```

## Capability expansion (batch 14)

- `net.port_scan` - added checkpoint/resume (`--checkpoint=` via `StateStore`), rate limiting (`--rate=`), and async bounded execution mode (`--async`, `--concurrency=`) using `core.async_exec.gather_limited`.
- `web.exploit_validate` - added controlled multi-type validation workflow (`--types=a,b`) under same explicit `--authorized` + `--scope-confirm` gate; added `xxe` type support.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
uv run pytest -q tests/unit/test_port_scan_checkpoint.py tests/unit/test_exploit_validate.py
# pass
```

## Capability expansion (batch 15)

- `recon.subdomain_aggregate` - wired `StateStore` checkpoint/resume (per-source), `RateLimiter`, and async bounded source collection (`--async`, `--concurrency=`, `--rate=`, `--checkpoint=`).
- Test proves resume skips completed source collectors and rate-limit waits do not repeat on resume.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 16)

- `web.dir_discover` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--async`, `--rate=`, `--checkpoint=`, `--threads=`).
- `web.cert_parse` - native certificate parser CLI tool (PEM file or live host) exposing subject/issuer/SAN/validity/fingerprint.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
PYTHONPATH=src uv run python -m mago.cli list | rg "dir_discover|cert_parse"
# tools discovered
```

## Capability expansion (batch 17)

- `web.crawler` - extended into bounded multi-page crawl engine with `StateStore` checkpoint/resume, `RateLimiter`, and async bounded page fetching (`--max-pages=`, `--rate=`, `--checkpoint=`, `--async`, `--concurrency=`). Default `max_pages=1` preserves prior single-pass behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 18)

- `web.vhost_discover` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--checkpoint=`, `--rate=`, `--async`, `--threads=`).
- `forensics.git_metadata` - native Git metadata parser/CLI tool (HEAD, config remotes/branches, commit object parsing from local .git).

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 19)

- `web.fuzzing.web_fuzzer` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`); preserved existing result shape.
- `web.http_message_parse` - native raw HTTP request/response parser CLI tool (start line, headers, cookies, body metadata).

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 20)

- `web.param_discover` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution for active probing (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`).
- `forensics.json_structure` - native JSON parser/structure summarizer CLI tool.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 21)

- `web.admin_discover` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`).
- `web.jwt_parse` - native JWT parser CLI tool (header/payload/claims/audit, no signature verification).

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 22)

- `web.api_spec_discover` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`).

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 23)

- `web.graphql_discover` - expanded to multi-path GraphQL discovery with `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`).
- `web.html_metadata` - native HTML metadata parser CLI tool (title/meta/links/scripts/headings/forms).

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 24)

- `web.git_exposure` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--threads=`).
- `forensics.xml_structure` - native XML parser/structure summarizer CLI tool.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 25)

- `recon.commoncrawl_urls` - wired `StateStore` checkpoint/resume and `RateLimiter` (`--checkpoint=`, `--rate=`), preserving harvest behavior/output.
- `recon.wayback_urls` - wired `StateStore` checkpoint/resume and `RateLimiter` (`--checkpoint=`, `--rate=`), preserving harvest behavior/output.
- `web.js_parse` - native JavaScript parser/analysis CLI tool (endpoints/URLs, imports/requires, sourceMappingURL, secret hints) using existing URL extraction engine.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run js_parse /tmp/sample.js
# pass (exit 0)
```

## Capability expansion (batch 26)

- `recon.crtsh_enum` - wired `StateStore` checkpoint/resume and `RateLimiter` (`--checkpoint=`, `--rate=`), preserving CT enum behavior/output.
- `web.source_map_parse` - native source map parser CLI tool (version/file/sources/sourcesContent/mappings/exposed paths summary) for JS source-map discovery/analysis.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run source_map_parse /tmp/app.js.map
# pass (exit 0)
```

## Capability expansion (batch 27)

- `web.backup_discover` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) preserving existing discovery behavior.
- `forensics.dns_parse` - native DNS wire-message parser CLI tool (header/flags/questions/answers/authorities/additionals, A/AAAA/CNAME/NS/MX/TXT/SOA/PTR parsing).

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run dns_parse /tmp/dns.bin
# pass (exit 0)
```

## Capability expansion (batch 28)

- `recon.rdns_sweep` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`).
- `web.robots_sitemap_parse` - native robots.txt/sitemap.xml parser CLI tool (structured fields/URL extraction), reusing existing crawler parsers.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run robots_sitemap_parse /tmp/robots.txt
# pass (exit 0)
```

## Capability expansion (batch 29)

- `web.cors_audit` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution for active origin probes (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`).
- `recon.ioc_parse` - native IOC parser/normalizer CLI tool (URLs, domains, IPs, emails, hashes, CVEs) for OSINT enrichment/parsing.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run ioc_parse /tmp/iocs.txt
# pass (exit 0)
```

## Capability expansion (batch 30)

- `web.http_methods` - expanded to optional bounded multi-method probing with `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--probe`, `--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) while preserving default OPTIONS behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 31)

- `recon.dns_permute` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution for candidate resolution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) while preserving generation/default behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 32)

- `recon.srv_enum` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) preserving bounded SRV enumeration behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 33)

- `net.packet.pcap`/`pcap_summary` - added ICMP protocol identification in native PCAP/PCAPNG parser (protocol/packet-analysis breadth) with unit test coverage.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 34)

- `recon.domain_squat_check` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--threads=`) for permutation DNS checks.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 35)

- `recon.whois_parse` - native WHOIS raw-text parser CLI tool (domain/registrar/dates/status/name servers/emails) for DNS/domain intelligence workflows.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run whois_parse /tmp/whois.txt
# pass (exit 0)
```

## Capability expansion (batch 36)

- `recon.zone_transfer` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) for bounded AXFR probing.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 37)

- `web.http_headers_parse` - native raw HTTP header parser CLI tool (structured headers/cookies + missing security-header gaps) for HTTP/web analysis workflows.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run http_headers_parse /tmp/h.txt
# pass (exit 0)
```

## Capability expansion (batch 38)

- `recon.domain_relationships` - native OSINT domain relationship graph builder (domain/IP/NS/MX/subdomain/cert/WHOIS/email/URL relations) from structured JSON inputs.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run domain_relationships /tmp/dom.json
# pass (exit 0)
```

## Capability expansion (batch 39)

- `recon.dns_cache_snoop` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) for bounded resolver cache-snoop checks.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 40)

- `osint.github_dork` - integrated as native ToolBase CLI module (public code search dork generation; optional live GitHub code-search execution when token provided) with structured output.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run github_dork example.com
# pass (exit 0)
```

## Capability expansion (batch 41)

- `osint.email_harvest` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving extraction behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run email_harvest /tmp/em.txt
# pass (exit 0)
```

## Capability expansion (batch 42)

- `web.smuggling_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 43)

- `web.cmdi_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 44)

- `web.sqli_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 45)

- `web.xss_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 46)

- `web.ssti_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 47)

- `web.ssrf_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 48)

- `web.xxe_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 49)

- `web.nosqli_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
# pass (exit 0)
```

## Capability expansion (batch 50)

- `web.lfi_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src/web/lfi_probe.py tests/unit/test_lfi_probe.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run lfi_probe 'https://example.com/?file=x'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 51)

- `web.crlf_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src/web/crlf_probe.py tests/unit/test_crlf_probe.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run crlf_probe 'https://example.com/?next=/home'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 52)

- `web.open_redirect_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src/web/open_redirect_probe.py tests/unit/test_open_redirect_probe.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run open_redirect_probe 'https://example.com/?next=/home'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 53)

- `web.trace_probe` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src/web/trace_probe.py tests/unit/test_trace_probe.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run trace_probe 'https://example.com'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 54)

- `web.verb_tamper` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src/web/verb_tamper.py tests/unit/test_verb_tamper.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run verb_tamper 'https://example.com/admin'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 55)

- `web.host_header_audit` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing probe function behavior.

Validation:
```bash
uv run ruff check src/web/host_header_audit.py tests/unit/test_host_header_audit.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run host_header_audit 'https://example.com'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 56)

- `web.graphql_audit` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing audit function behavior.

Validation:
```bash
uv run ruff check src/web/graphql_audit.py tests/unit/test_graphql_audit.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run graphql_audit 'https://example.com/graphql'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 57)

- `web.rate_limit_audit` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing audit function behavior.

Validation:
```bash
uv run ruff check src/web/rate_limit_audit.py tests/unit/test_rate_limit_audit.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run rate_limit_audit 'https://example.com/api'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 58)

- `web.cors_audit` - added explicit authorization/scope-confirm gate for `--active` probe mode (controlled/authorized probing) while preserving existing passive/active audit behavior.

Validation:
```bash
uv run ruff check src/web/cors_audit.py tests/unit/test_cors_audit.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run cors_audit 'https://example.com' -- --active
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 59)

- `web.vuln_scan` (`web_vuln_scan`) - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing scan function behavior.

Validation:
```bash
uv run ruff check src/web/vuln_scan.py tests/unit/test_vuln_scan.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run web_vuln_scan 'https://example.com/search?q=test'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 60)

- `web.fuzzing.web_fuzzer` (`web_fuzzer`) - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing checkpoint/rate-limit/async probe behavior.

Validation:
```bash
uv run ruff check src/web/fuzzing/web_fuzzer.py tests/unit/test_web_fuzzer_checkpoint.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run web_fuzzer 'https://example.com'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 61)

- `web.dir_discover` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing checkpoint/rate-limit/async discovery behavior.

Validation:
```bash
uv run ruff check src/web/dir_discover.py tests/unit/test_dir_discover_checkpoint.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run dir_discover 'https://example.com'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 62)

- `web.admin_discover` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing checkpoint/rate-limit/async discovery behavior.

Validation:
```bash
uv run ruff check src/web/admin_discover.py tests/unit/test_admin_discover_checkpoint.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run admin_discover 'https://example.com'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 63)

- `web.backup_discover` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing checkpoint/rate-limit/async discovery behavior.

Validation:
```bash
uv run ruff check src/web/backup_discover.py tests/unit/test_backup_discover_checkpoint.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run backup_discover 'https://example.com'
# gate returns authorization_required (exit 0)
```

## Capability expansion (batch 64)

- `web.git_exposure` - added explicit authorization/scope-confirm gate to active CLI execution (controlled/authorized probing) while preserving existing checkpoint/rate-limit/async detection behavior.

Validation:
```bash
uv run ruff check src/web/git_exposure.py tests/unit/test_git_exposure_checkpoint.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run git_exposure 'https://example.com'
# gate returns authorization_required (exit 0)
```

## Capability adjustment (batch 65)

- Removed authorization/scope-confirm execution gates from active web probe/audit/discovery modules and `exploit_validate` per operator direction (no authorization/scope gating in CLI execution). Kept underlying probe/discovery behavior intact.

Validation:
```bash
uv run ruff check src tests && uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run lfi_probe 'http://127.0.0.1:9/?file=x'
rg -n "authorization_required|scope_not_confirmed" src tests
# pass (exit 0); no authorization gate strings remain
```

## Capability expansion (batch 66)

- `web.subdomain_takeover` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) into takeover checks (injectable check function for tests).

Validation:
```bash
uv run ruff check src/web/subdomain_takeover.py tests/unit/test_subdomain_takeover_checkpoint.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run subdomain_takeover example.invalid -- --max-subs=2 --checkpoint=tk-demo --async --concurrency=2
# pass (exit 0)
```

## Capability expansion (batch 67)

- `recon.dns_records` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) into DNS record enumeration.

Validation:
```bash
uv run ruff check src/recon/dns_records.py tests/unit/test_dns_records.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run dns_records example.com -- --types=A,NS --async --concurrency=2 --checkpoint=dnsr-demo
# pass (exit 0)
```

## Capability expansion (batch 68)

- `recon.dkim_check` - wired `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) into DKIM selector checks.

Validation:
```bash
uv run ruff check src/recon/dkim_check.py tests/unit/test_dkim_check.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run dkim_check example.com -- --selectors=default,selector1 --async --checkpoint=dkim-demo
# pass (exit 0)
```

## Capability expansion (batch 69)

- `recon.rdap_lookup` - added bulk RDAP lookup workflow with `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--targets=`, file input, `--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) while preserving single-target behavior.

Validation:
```bash
uv run ruff check src/recon/rdap_lookup.py tests/unit/test_rdap_lookup.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run rdap_lookup example.com
# pass (exit 0)
```

## Capability expansion (batch 70)

- `web.robots_sitemap_parse` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving parsing behavior.

Validation:
```bash
uv run ruff check src/web/robots_sitemap_parse.py tests/unit/test_robots_sitemap_parse.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run robots_sitemap_parse /tmp/robots.txt
# pass (exit 0)
```

## Capability expansion (batch 71)

- `web.security_txt` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving parsing/fetch behavior.

Validation:
```bash
uv run ruff check src/web/security_txt.py tests/unit/test_security_txt.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run security_txt example.com
# pass (exit 0)
```

## Capability expansion (batch 72)

- `web.tech_fingerprint` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving fingerprinting behavior.

Validation:
```bash
uv run ruff check src/web/tech_fingerprint.py tests/unit/test_tech_fingerprint.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run tech_fingerprint example.com
# pass (exit 0)
```

## Capability expansion (batch 73)

- `web.waf_detect` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving WAF detection behavior.

Validation:
```bash
uv run ruff check src/web/waf_detect.py tests/unit/test_waf_detect.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run waf_detect example.com
# pass (exit 0)
```

## Capability expansion (batch 74)

- `web.cookie_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving cookie audit behavior.

Validation:
```bash
uv run ruff check src/web/cookie_audit.py tests/unit/test_cookie_audit.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run cookie_audit example.com
# pass (exit 0)
```

## Capability expansion (batch 75)

- `web.cors_audit` - consolidated default fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving passive/active audit and checkpoint/rate-limit/async behavior.

Validation:
```bash
uv run ruff check src/web/cors_audit.py tests/unit/test_cors_audit.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run cors_audit example.com
# pass (exit 0)
```

## Capability expansion (batch 76)

- `web.js_harvest` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving JS endpoint/secret extraction behavior.

Validation:
```bash
uv run ruff check src/web/js_harvest.py tests/unit/test_js_harvest.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run js_harvest /tmp/app.js
# pass (exit 0)
```

## Capability expansion (batch 77)

- `web.error_disclosure` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving disclosure detection behavior.

Validation:
```bash
uv run ruff check src/web/error_disclosure.py tests/unit/test_error_disclosure.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run error_disclosure example.com
# pass (exit 0)
```

## Capability expansion (batch 78)

- `web.clickjacking` (`clickjacking_audit`) - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving clickjacking audit behavior.

Validation:
```bash
uv run ruff check src/web/clickjacking.py tests/unit/test_clickjacking.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run clickjacking_audit example.com
# pass (exit 0)
```

## Capability expansion (batch 79)

- `web.dir_listing` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving directory-listing detection behavior.

Validation:
```bash
uv run ruff check src/web/dir_listing.py tests/unit/test_dir_listing.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run dir_listing https://example.com
# pass (exit 0)
```

## Capability expansion (batch 80)

- `web.etag_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving ETag audit behavior.

Validation:
```bash
uv run ruff check src/web/etag_audit.py tests/unit/test_etag_audit.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run etag_audit https://example.com
# pass (exit 0)
```

## Capability expansion (batch 81)

- `recon.caa_check` - added bulk CAA audit workflow with `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--targets=`, file input, `--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) while preserving single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_caa_check.py
uv run ruff check src/recon/caa_check.py tests/unit/test_caa_check.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/recon/caa_check.py -q
PYTHONPATH=src uv run python -m mago.cli run caa_check example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=caa-demo
# pass (exit 0)
```

## Capability expansion (batch 82)

- `recon.dnssec_check` - added bulk DNSSEC audit workflow with `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--targets=`, file input, `--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) while preserving single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_dnssec_check.py
uv run ruff check src/recon/dnssec_check.py tests/unit/test_dnssec_check.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/recon/dnssec_check.py -q
PYTHONPATH=src uv run python -m mago.cli run dnssec_check example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=dnssec-demo
# pass (exit 0)
```

## Capability expansion (batch 83)

- `web.source_map_parse` - consolidated URL fetch onto shared `core.http.client.HTTPClient` and added bulk source-map parsing workflow with `StateStore` checkpoint/resume, `RateLimiter`, and async bounded execution (`--targets=`, `.txt` file input, `--rate=`, `--checkpoint=`, `--async`, `--concurrency=`) while preserving single-target parse behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_source_map_parse.py
uv run ruff check src/web/source_map_parse.py tests/unit/test_source_map_parse.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/source_map_parse.py -q
PYTHONPATH=src uv run python -m mago.cli run source_map_parse /tmp/maps.txt -- --async --checkpoint=sourcemap-demo
# pass (exit 0)
```

## Capability expansion (batch 84)

- `web.graphql_audit` - consolidated default POST/GET fetch paths onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving GraphQL audit behavior and injectable hooks.

Validation:
```bash
uv run pytest -q tests/unit/test_graphql_audit.py
uv run ruff check src/web/graphql_audit.py tests/unit/test_graphql_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/graphql_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run graphql_audit https://example.com/graphql
# pass (exit 0)
```

## Capability expansion (batch 85)

- `web.open_redirect_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving open-redirect canary probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_open_redirect_probe.py
uv run ruff check src/web/open_redirect_probe.py tests/unit/test_open_redirect_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/open_redirect_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run open_redirect_probe 'http://127.0.0.1:9/?next=/home'
# pass (exit 0)
```

## Capability expansion (batch 86)

- `web.crlf_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving CRLF/header-injection canary probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_crlf_probe.py
uv run ruff check src/web/crlf_probe.py tests/unit/test_crlf_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/crlf_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run crlf_probe 'http://127.0.0.1:9/?next=/home'
# pass (exit 0)
```

## Capability expansion (batch 87)

- `web.lfi_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving LFI/path-traversal canary probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_lfi_probe.py
uv run ruff check src/web/lfi_probe.py tests/unit/test_lfi_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/lfi_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run lfi_probe 'http://127.0.0.1:9/?file=x'
# pass (exit 0)
```

## Capability expansion (batch 88)

- `web.ssrf_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded SSRF canary probe behavior; made size-delta handling resilient to HTTPResult.

Validation:
```bash
uv run pytest -q tests/unit/test_ssrf_probe.py
uv run ruff check src/web/ssrf_probe.py tests/unit/test_ssrf_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/ssrf_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run ssrf_probe 'http://127.0.0.1:9/?url=http://safe'
# pass (exit 0)
```

## Capability expansion (batch 89)

- `web.nosqli_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded NoSQL injection heuristic probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_nosqli_probe.py
uv run ruff check src/web/nosqli_probe.py tests/unit/test_nosqli_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/nosqli_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run nosqli_probe 'http://127.0.0.1:9/?id=1'
# pass (exit 0)
```

## Capability expansion (batch 90)

- `web.rate_limit_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded rate-limit header/status audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_rate_limit_audit.py
uv run ruff check src/web/rate_limit_audit.py tests/unit/test_rate_limit_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/rate_limit_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run rate_limit_audit https://example.com -- --count=1
# pass (exit 0)
```

## Capability expansion (batch 91)

- `web.host_header_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded Host/X-Forwarded-Host reflection audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_host_header_audit.py
uv run ruff check src/web/host_header_audit.py tests/unit/test_host_header_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/host_header_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run host_header_audit http://127.0.0.1:9/
# pass (exit 0)
```

## Capability expansion (batch 92)

- `web.backup_discover` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded backup discovery behavior and existing checkpoint/rate-limit/async support.

Validation:
```bash
uv run pytest -q tests/unit/test_backup_discover.py
uv run ruff check src/web/backup_discover.py tests/unit/test_backup_discover.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/backup_discover.py -q
PYTHONPATH=src uv run python -m mago.cli run backup_discover http://127.0.0.1:9 -- --limit=1
# pass (exit 0)
```

## Capability expansion (batch 93)

- `web.git_exposure` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving exposure-detection behavior and existing checkpoint/rate-limit/async support.

Validation:
```bash
uv run pytest -q tests/unit/test_git_exposure.py
uv run ruff check src/web/git_exposure.py tests/unit/test_git_exposure.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/git_exposure.py -q
PYTHONPATH=src uv run python -m mago.cli run git_exposure http://127.0.0.1:9
# pass (exit 0)
```

## Capability expansion (batch 94)

- `web.sqli_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded SQLi error-based probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_sqli_probe.py
uv run ruff check src/web/sqli_probe.py tests/unit/test_sqli_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/sqli_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run sqli_probe 'http://127.0.0.1:9/?id=1'
# pass (exit 0)
```

## Capability expansion (batch 95)

- `web.xss_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded reflected-XSS/context probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_xss_probe.py
uv run ruff check src/web/xss_probe.py tests/unit/test_xss_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/xss_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run xss_probe 'http://127.0.0.1:9/?q=test'
# pass (exit 0)
```

## Capability expansion (batch 96)

- `web.ssti_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded SSTI canary probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_ssti_probe.py
uv run ruff check src/web/ssti_probe.py tests/unit/test_ssti_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/ssti_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run ssti_probe 'http://127.0.0.1:9/?q=test'
# pass (exit 0)
```

## Capability expansion (batch 97)

- `web.cmdi_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded command-injection canary probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_cmdi_probe.py
uv run ruff check src/web/cmdi_probe.py tests/unit/test_cmdi_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/cmdi_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run cmdi_probe 'http://127.0.0.1:9/?cmd=ping'
# pass (exit 0)
```

## Capability expansion (batch 98)

- `web.smuggling_probe` - consolidated default fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving conservative CL/TE ambiguity probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_smuggling_probe.py
uv run ruff check src/web/smuggling_probe.py tests/unit/test_smuggling_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/smuggling_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run smuggling_probe http://127.0.0.1:9/
# pass (exit 0)
```

## Capability expansion (batch 99)

- `web.xxe_probe` - consolidated default fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded XXE entity-reflection probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_xxe_probe.py
uv run ruff check src/web/xxe_probe.py tests/unit/test_xxe_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/xxe_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run xxe_probe http://127.0.0.1:9/
# pass (exit 0)
```

## Capability expansion (batch 100)

- `web.verb_tamper` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded HTTP verb tampering probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_verb_tamper.py
uv run ruff check src/web/verb_tamper.py tests/unit/test_verb_tamper.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/verb_tamper.py -q
PYTHONPATH=src uv run python -m mago.cli run verb_tamper http://127.0.0.1:9/
# pass (exit 0)
```

## Capability expansion (batch 101)

- `web.cache_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving cache-header audit/response analysis behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_cache_audit.py
uv run ruff check src/web/cache_audit.py tests/unit/test_cache_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/cache_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run cache_audit https://example.com
# pass (exit 0)
```

## Capability expansion (batch 102)

- `web.csp_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving CSP audit/response-analysis behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_csp_audit.py
uv run ruff check src/web/csp_audit.py tests/unit/test_csp_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/csp_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run csp_audit https://example.com
# pass (exit 0)
```

## Capability expansion (batch 103)

- `web.alt_svc_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving Alt-Svc/HTTP3 response-analysis behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_alt_svc_audit.py
uv run ruff check src/web/alt_svc_audit.py tests/unit/test_alt_svc_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/alt_svc_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run alt_svc_audit https://example.com
# pass (exit 0)
```

## Capability expansion (batch 104)

- `web.crossdomain_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving crossdomain/clientaccess policy audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_crossdomain_audit.py
uv run ruff check src/web/crossdomain_audit.py tests/unit/test_crossdomain_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/crossdomain_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run crossdomain_audit https://example.com
# pass (exit 0)
```

## Capability expansion (batch 105)

- `web.auth_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving authentication-surface audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_auth_audit.py
uv run ruff check src/web/auth_audit.py tests/unit/test_auth_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/auth_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run auth_audit https://example.com
# pass (exit 0)
```

## Capability expansion (batch 106)

- `web.cms_detect` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving CMS fingerprinting behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_cms_detect.py
uv run ruff check src/web/cms_detect.py tests/unit/test_cms_detect.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/cms_detect.py -q
PYTHONPATH=src uv run python -m mago.cli run cms_detect https://example.com
# pass (exit 0)
```

## Capability expansion (batch 107)

- `web.admin_discover` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded admin discovery behavior and existing checkpoint/rate-limit/async support.

Validation:
```bash
uv run pytest -q tests/unit/test_admin_discover.py
uv run ruff check src/web/admin_discover.py tests/unit/test_admin_discover.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/admin_discover.py -q
PYTHONPATH=src uv run python -m mago.cli run admin_discover http://127.0.0.1:9 -- --limit=1
# pass (exit 0)
```

## Capability expansion (batch 108)

- `web.api_spec_discover` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving API spec discovery behavior and existing checkpoint/rate-limit/async support.

Validation:
```bash
uv run pytest -q tests/unit/test_api_spec_discover.py
uv run ruff check src/web/api_spec_discover.py tests/unit/test_api_spec_discover.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/api_spec_discover.py -q
PYTHONPATH=src uv run python -m mago.cli run api_spec_discover http://127.0.0.1:9 -- --limit=1
# pass (exit 0)
```

## Capability expansion (batch 109)

- `web.dir_discover` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded directory discovery behavior and existing checkpoint/rate-limit/async support.

Validation:
```bash
uv run pytest -q tests/unit/test_dir_discover.py
uv run ruff check src/web/dir_discover.py tests/unit/test_dir_discover.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/dir_discover.py -q
PYTHONPATH=src uv run python -m mago.cli run dir_discover http://127.0.0.1:9 -- --max-paths=1
# pass (exit 0)
```

## Capability expansion (batch 110)

- `web.param_discover` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage/fallback) while preserving passive/active parameter discovery behavior and existing checkpoint/rate-limit/async support.

Validation:
```bash
uv run pytest -q tests/unit/test_param_discover.py
uv run ruff check src/web/param_discover.py tests/unit/test_param_discover.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/param_discover.py -q
PYTHONPATH=src uv run python -m mago.cli run param_discover https://example.com
# pass (exit 0)
```

## Capability expansion (batch 111)

- `web.vhost_discover` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving virtual-host discovery behavior and existing checkpoint/rate-limit/async support.

Validation:
```bash
uv run pytest -q tests/unit/test_vhost_discover.py
uv run ruff check src/web/vhost_discover.py tests/unit/test_vhost_discover.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/vhost_discover.py -q
PYTHONPATH=src uv run python -m mago.cli run vhost_discover http://127.0.0.1:9 -- --domain=example.com
# pass (exit 0)
```

## Capability expansion (batch 112)

- `web.graphql_discover` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving GraphQL endpoint discovery behavior and existing checkpoint/rate-limit/async support.

Validation:
```bash
uv run pytest -q tests/unit/test_graphql_discover.py
uv run ruff check src/web/graphql_discover.py tests/unit/test_graphql_discover.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/graphql_discover.py -q
PYTHONPATH=src uv run python -m mago.cli run graphql_discover http://127.0.0.1:9
# pass (exit 0)
```

## Capability expansion (batch 113)

- `web.http_methods` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving OPTIONS/probe audit behavior and existing checkpoint/rate-limit/async support.

Validation:
```bash
uv run pytest -q tests/unit/test_http_methods.py
uv run ruff check src/web/http_methods.py tests/unit/test_http_methods.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/http_methods.py -q
PYTHONPATH=src uv run python -m mago.cli run http_methods https://example.com
# pass (exit 0)
```

## Capability expansion (batch 114)

- `web.redirect_chain` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving redirect-chain tracing behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_redirect_chain.py
uv run ruff check src/web/redirect_chain.py tests/unit/test_redirect_chain.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/redirect_chain.py -q
PYTHONPATH=src uv run python -m mago.cli run redirect_chain https://example.com
# pass (exit 0)
```

## Capability expansion (batch 115)

- `web.https_redirect_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving HTTPS redirect/HSTS audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_https_redirect_audit.py
uv run ruff check src/web/https_redirect_audit.py tests/unit/test_https_redirect_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/https_redirect_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run https_redirect_audit example.com
# pass (exit 0)
```

## Capability expansion (batch 116)

- `web.mixed_content_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving mixed-content audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_mixed_content_audit.py
uv run ruff check src/web/mixed_content_audit.py tests/unit/test_mixed_content_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/mixed_content_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run mixed_content_audit https://example.com
# pass (exit 0)
```

## Capability expansion (batch 117)

- `web.favicon_hash` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving favicon hash fingerprint behavior (MD5/SHA256/Shodan MMH3).

Validation:
```bash
uv run pytest -q tests/unit/test_favicon_hash.py
uv run ruff check src/web/favicon_hash.py tests/unit/test_favicon_hash.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/favicon_hash.py -q
PYTHONPATH=src uv run python -m mago.cli run favicon_hash https://example.com
# pass (exit 0)
```

## Capability expansion (batch 118)

- `web.form_extract` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving HTML form extraction behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_form_extract.py
uv run ruff check src/web/form_extract.py tests/unit/test_form_extract.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/form_extract.py -q
PYTHONPATH=src uv run python -m mago.cli run form_extract https://example.com
# pass (exit 0)
```

## Capability expansion (batch 119)

- `web.html_comments` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving HTML comment extraction behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_html_comments.py
uv run ruff check src/web/html_comments.py tests/unit/test_html_comments.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/html_comments.py -q
PYTHONPATH=src uv run python -m mago.cli run html_comments https://example.com
# pass (exit 0)
```

## Capability expansion (batch 120)

- `web.js_lib_detect` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving JS library/version detection behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_js_lib_detect.py
uv run ruff check src/web/js_lib_detect.py tests/unit/test_js_lib_detect.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/js_lib_detect.py -q
PYTHONPATH=src uv run python -m mago.cli run js_lib_detect https://example.com
# pass (exit 0)
```

## Capability expansion (batch 121)

- `web.openapi_discover` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving OpenAPI/Swagger discovery behavior; added fetch-path unit test.

Validation:
```bash
uv run pytest -q tests/unit/test_openapi_discover.py
uv run ruff check src/web/openapi_discover.py tests/unit/test_openapi_discover.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/openapi_discover.py -q
PYTHONPATH=src uv run python -m mago.cli run openapi_discover https://example.com
# pass (exit 0)
```

## Capability expansion (batch 122)

- `web.http_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving HTTP probing behavior (status/title/content-length/content-type/redirects).

Validation:
```bash
uv run pytest -q tests/unit/test_http_probe.py
uv run ruff check src/web/http_probe.py tests/unit/test_http_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/http_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run http_probe example.com
# pass (exit 0)
```

## Capability expansion (batch 123)

- `web.favicon_hash` - fixed fetch consolidation to use `HTTPClient.request(..., raise_for_status=False)` (raw response) so favicon bytes/content are preserved; `request_raw()` HTTPResult lacked `.content`.

Validation:
```bash
uv run pytest -q tests/unit/test_favicon_hash.py
uv run ruff check src/web/favicon_hash.py tests/unit/test_favicon_hash.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run favicon_hash https://example.com
# pass (exit 0)
```

## Capability expansion (batch 124)

- `web.dir_discover`, `web.backup_discover`, `web.git_exposure` - switched HTTP fetch from `HTTPClient.request_raw()` (HTTPResult, no binary `.content`) to `HTTPClient.request(..., raise_for_status=False)` to preserve raw response bytes/content needed by discovery logic.

Validation:
```bash
uv run pytest -q tests/unit/test_dir_discover.py tests/unit/test_backup_discover.py tests/unit/test_git_exposure.py
uv run ruff check src/web/dir_discover.py src/web/backup_discover.py src/web/git_exposure.py
uv run mypy && uv run pytest -q
PYTHONPATH=src uv run python -m mago.cli run git_exposure http://127.0.0.1:9
# pass (exit 0)
```

## Capability expansion (batch 125)

- `web.server_info` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving server/banner disclosure audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_server_info.py
uv run ruff check src/web/server_info.py tests/unit/test_server_info.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/server_info.py -q
PYTHONPATH=src uv run python -m mago.cli run server_info https://example.com
# pass (exit 0)
```

## Capability expansion (batch 126)

- `web.security_headers` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving security header audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_security_headers.py
uv run ruff check src/web/security_headers.py tests/unit/test_security_headers.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/security_headers.py -q
PYTHONPATH=src uv run python -m mago.cli run security_headers https://example.com
# pass (exit 0)
```

## Capability expansion (batch 127)

- `web.sri_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving SRI audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_sri_audit.py
uv run ruff check src/web/sri_audit.py tests/unit/test_sri_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/sri_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run sri_audit https://example.com
# pass (exit 0)
```

## Capability expansion (batch 128)

- `web.trace_probe` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded TRACE method probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_trace_probe.py
uv run ruff check src/web/trace_probe.py tests/unit/test_trace_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/trace_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run trace_probe https://example.com
# pass (exit 0)
```

## Capability expansion (batch 129)

- `web.robots_sitemap` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving robots.txt/sitemap.xml discovery behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_robots_sitemap.py
uv run ruff check src/web/robots_sitemap.py tests/unit/test_robots_sitemap.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/robots_sitemap.py -q
PYTHONPATH=src uv run python -m mago.cli run robots_sitemap https://example.com
# pass (exit 0)
```

## Capability expansion (batch 130)

- `web.permissions_policy_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving Permissions-Policy/Feature-Policy audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_permissions_policy_audit.py
uv run ruff check src/web/permissions_policy_audit.py tests/unit/test_permissions_policy_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/permissions_policy_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run permissions_policy_audit https://example.com
# pass (exit 0)
```

## Capability expansion (batch 131)

- `web.sourcemap_extract` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving sourcemap discovery/extraction behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_sourcemap_extract.py
uv run ruff check src/web/sourcemap_extract.py tests/unit/test_sourcemap_extract.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/sourcemap_extract.py -q
PYTHONPATH=src uv run python -m mago.cli run sourcemap_extract https://example.com
# pass (exit 0)
```

## Capability expansion (batch 132)

- `web.page_extract` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving page extraction behavior (links/emails/forms/scripts/meta/comments).

Validation:
```bash
uv run pytest -q tests/unit/test_page_extract.py
uv run ruff check src/web/page_extract.py tests/unit/test_page_extract.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/page_extract.py -q
PYTHONPATH=src uv run python -m mago.cli run page_extract https://example.com
# pass (exit 0)
```

## Capability expansion (batch 133)

- `recon.wayback_urls` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving Wayback CDX harvesting, checkpoint, and rate-limit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_wayback_urls.py
uv run ruff check src/recon/wayback_urls.py tests/unit/test_wayback_urls.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/recon/wayback_urls.py -q
PYTHONPATH=src uv run python -m mago.cli run wayback_urls example.com -- --limit=2
# pass (exit 0)
```

## Capability expansion (batch 134)

- `recon.commoncrawl_urls` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving Common Crawl CDX harvesting, checkpoint, and rate-limit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_commoncrawl_urls.py
uv run ruff check src/recon/commoncrawl_urls.py tests/unit/test_commoncrawl_urls.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/recon/commoncrawl_urls.py -q
PYTHONPATH=src uv run python -m mago.cli run commoncrawl_urls example.com -- --limit=2
# pass (exit 0)
```

## Capability expansion (batch 135)

- `recon.crtsh_enum` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving CT subdomain enumeration, checkpoint, and rate-limit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_crtsh_enum.py
uv run ruff check src/recon/crtsh_enum.py tests/unit/test_crtsh_enum.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/recon/crtsh_enum.py -q
PYTHONPATH=src uv run python -m mago.cli run crtsh_enum example.com
# pass (exit 0; real run hit upstream crt.sh HTTP 502, handled correctly)
```

## Capability expansion (batch 136)

- `recon.url.wayback_params` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving Wayback CDX parameter mining behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_wayback_params.py
uv run ruff check src/recon/url/wayback_params.py tests/unit/test_wayback_params.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/recon/url/wayback_params.py -q
PYTHONPATH=src uv run python -m mago.cli run wayback_params example.com -- --limit=5
# pass (exit 0)
```

## Capability expansion (batch 137)

- `web.js_parse` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed inline `requests` usage) while preserving JS parse/fetch behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_js_parse.py
uv run ruff check src/web/js_parse.py tests/unit/test_js_parse.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/js_parse.py -q
PYTHONPATH=src uv run python -m mago.cli run js_parse https://example.com
# pass (exit 0)
```

## Capability expansion (batch 138)

- `web.fuzzing.web_fuzzer` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage/session) while preserving path probing, checkpoint, rate-limit, and async behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_web_fuzzer_checkpoint.py
uv run ruff check src/web/fuzzing/web_fuzzer.py tests/unit/test_web_fuzzer_checkpoint.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/fuzzing/web_fuzzer.py -q
PYTHONPATH=src uv run python -m mago.cli run web_fuzzer http://127.0.0.1:9 -- --max-paths=1 --threads=1
# pass (exit 0; bounded localhost closed-port probe)
```

## Capability expansion (batch 139)

- `web.crawler` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving bounded crawling, checkpoint, rate-limit, and async behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_crawler_checkpoint.py
uv run ruff check src/web/crawler.py tests/unit/test_crawler_checkpoint.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/crawler.py -q
PYTHONPATH=src uv run python -m mago.cli run crawler https://example.com -- --max-pages=1
# pass (exit 0)
```

## Capability expansion (batch 140)

- `recon.rdap_lookup` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving RDAP lookup, checkpoint, rate-limit, and async/bulk behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_rdap_lookup.py
uv run ruff check src/recon/rdap_lookup.py tests/unit/test_rdap_lookup.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/recon/rdap_lookup.py -q
PYTHONPATH=src uv run python -m mago.cli run rdap_lookup example.com
# pass (exit 0)
```

## Capability expansion (batch 141)

- `intel.cve_lookup` - consolidated live CIRCL CVE fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving CVE extraction/lookup behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_cve_lookup.py
uv run ruff check src/intel/cve_lookup.py tests/unit/test_cve_lookup.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/intel/cve_lookup.py -q
PYTHONPATH=src uv run python -m mago.cli run cve_lookup CVE-2021-44228
# pass (exit 0)
```

## Capability expansion (batch 142)

- `web.url_extract` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed inline `requests` usage) while preserving URL/endpoint extraction behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_url_extract.py
uv run ruff check src/web/url_extract.py tests/unit/test_url_extract.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/url_extract.py -q
PYTHONPATH=src uv run python -m mago.cli run url_extract https://example.com
# pass (exit 0)
```

## Capability expansion (batch 143)

- `web.upload_audit` - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving upload-form audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_upload_audit.py
uv run ruff check src/web/upload_audit.py tests/unit/test_upload_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/upload_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run upload_audit https://example.com
# pass (exit 0)
```

## Capability expansion (batch 144)

- `web.vuln_scan` (`web_vuln_scan`) - consolidated URL fetch path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving benign vuln probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_web_vuln_scan.py
uv run ruff check src/web/vuln_scan.py tests/unit/test_web_vuln_scan.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/vuln_scan.py -q
PYTHONPATH=src uv run python -m mago.cli run web_vuln_scan http://127.0.0.1:9/
# pass (exit 0; bounded localhost closed-port probe)
```

## Capability expansion (batch 145)

- `web.audit.payment_audit` - consolidated HTTP probe path onto shared `core.http.client.HTTPClient` (removed direct `requests` usage) while preserving payment-audit probe behavior; added unit test for probe/execute behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_payment_audit.py
uv run ruff check src/web/audit/payment_audit.py tests/unit/test_payment_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/audit/payment_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run payment_audit http://127.0.0.1:9 -- --checkout=/checkout --payment=/pay
# pass (exit 0; bounded localhost closed-port probe)
```

## Capability expansion (batch 146)

- `web.security_headers` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_security_headers.py
uv run ruff check src/web/security_headers.py tests/unit/test_security_headers.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/security_headers.py -q
PYTHONPATH=src uv run python -m mago.cli run security_headers example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=sechdr-demo
# pass (exit 0)
```

## Capability expansion (batch 147)

- `web.waf_detect` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target WAF detection behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_waf_detect.py
uv run ruff check src/web/waf_detect.py tests/unit/test_waf_detect.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/waf_detect.py -q
PYTHONPATH=src uv run python -m mago.cli run waf_detect example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=waf-demo
# pass (exit 0)
```

## Capability expansion (batch 148)

- `web.tech_fingerprint` - added bulk target fingerprinting with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_tech_fingerprint.py
uv run ruff check src/web/tech_fingerprint.py tests/unit/test_tech_fingerprint.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/tech_fingerprint.py -q
PYTHONPATH=src uv run python -m mago.cli run tech_fingerprint example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=tf-demo
# pass (exit 0)
```

## Capability expansion (batch 149)

- `web.cms_detect` - added bulk target detection with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target passive/active behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_cms_detect.py
uv run ruff check src/web/cms_detect.py tests/unit/test_cms_detect.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/cms_detect.py -q
PYTHONPATH=src uv run python -m mago.cli run cms_detect example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=cms-demo
# pass (exit 0)
```

## Capability expansion (batch 150)

- `web.server_info` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_server_info.py
uv run ruff check src/web/server_info.py tests/unit/test_server_info.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/server_info.py -q
PYTHONPATH=src uv run python -m mago.cli run server_info example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=si-demo
# pass (exit 0)
```

## Capability expansion (batch 151)

- `web.cookie_audit` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target cookie audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_cookie_audit.py
uv run ruff check src/web/cookie_audit.py tests/unit/test_cookie_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/cookie_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run cookie_audit example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=ca-demo
# pass (exit 0)
```

## Capability expansion (batch 152)

- `web.http_probe` - added bulk target probing with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target probe behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_http_probe.py
uv run ruff check src/web/http_probe.py tests/unit/test_http_probe.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/http_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run http_probe example.com -- --targets=https://example.com,https://example.org --async --concurrency=2 --checkpoint=hp-demo
# pass (exit 0)
```

## Capability expansion (batch 153)

- `web.tls_probe` - added bulk target TLS probing with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target TLS audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_tls_probe_module.py tests/unit/test_tls_probe_compat.py tests/unit/test_tls_certs.py
uv run ruff check src/web/tls_probe.py tests/unit/test_tls_probe_module.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/tls_probe.py -q
PYTHONPATH=src uv run python -m mago.cli run tls_probe example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=tls-demo
# pass (exit 0)
```

## Capability expansion (batch 154)

- `web.https_redirect_audit` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_https_redirect_audit.py
uv run ruff check src/web/https_redirect_audit.py tests/unit/test_https_redirect_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/https_redirect_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run https_redirect_audit example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=hra-demo
# pass (exit 0)
```

## Capability expansion (batch 155)

- `web.robots_sitemap` - added bulk target discovery with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_robots_sitemap.py
uv run ruff check src/web/robots_sitemap.py tests/unit/test_robots_sitemap.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/robots_sitemap.py -q
PYTHONPATH=src uv run python -m mago.cli run robots_sitemap example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=rs-demo
# pass (exit 0)
```

## Capability expansion (batch 156)

- `web.favicon_hash` - added bulk target hashing with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_favicon_hash.py
uv run ruff check src/web/favicon_hash.py tests/unit/test_favicon_hash.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/favicon_hash.py -q
PYTHONPATH=src uv run python -m mago.cli run favicon_hash example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=fh-demo
# pass (exit 0)
```

## Capability expansion (batch 157)

- `web.mixed_content_audit` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_mixed_content_audit.py
uv run ruff check src/web/mixed_content_audit.py tests/unit/test_mixed_content_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/mixed_content_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run mixed_content_audit example.com -- --targets=https://example.com,https://example.org --async --concurrency=2 --checkpoint=mc-demo
# pass (exit 0)
```

## Capability expansion (batch 158)

- `web.sri_audit` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_sri_audit.py
uv run ruff check src/web/sri_audit.py tests/unit/test_sri_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/sri_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run sri_audit example.com -- --targets=https://example.com,https://example.org --async --concurrency=2 --checkpoint=sri-demo
# pass (exit 0)
```

## Capability expansion (batch 159)

- `web.permissions_policy_audit` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_permissions_policy_audit.py
uv run ruff check src/web/permissions_policy_audit.py tests/unit/test_permissions_policy_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/permissions_policy_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run permissions_policy_audit example.com -- --targets=https://example.com,https://example.org --async --concurrency=2 --checkpoint=pp-demo
# pass (exit 0)
```

## Capability expansion (batch 160)

- `web.csp_audit` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target CSP audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_csp_audit.py
uv run ruff check src/web/csp_audit.py tests/unit/test_csp_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/csp_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run csp_audit example.com -- --targets=https://example.com,https://example.org --async --concurrency=2 --checkpoint=csp-demo
# pass (exit 0)
```

## Capability expansion (batch 161)

- `web.cache_audit` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target cache audit behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_cache_audit.py
uv run ruff check src/web/cache_audit.py tests/unit/test_cache_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/cache_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run cache_audit example.com -- --targets=https://example.com,https://example.org --async --concurrency=2 --checkpoint=cache-demo
# pass (exit 0)
```

## Capability expansion (batch 162)

- `web.crossdomain_audit` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_crossdomain_audit.py
uv run ruff check src/web/crossdomain_audit.py tests/unit/test_crossdomain_audit.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/crossdomain_audit.py -q
PYTHONPATH=src uv run python -m mago.cli run crossdomain_audit example.com -- --targets=https://example.com,https://example.org --async --concurrency=2 --checkpoint=cd-demo
# pass (exit 0)
```

## Capability expansion (batch 163)

- `web.clickjacking` (clickjacking_audit) - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_clickjacking.py
uv run ruff check src/web/clickjacking.py tests/unit/test_clickjacking.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/clickjacking.py -q
PYTHONPATH=src uv run python -m mago.cli run clickjacking_audit example.com -- --targets=https://example.com,https://example.org --async --concurrency=2 --checkpoint=cj-demo
# pass (exit 0)
```

## Capability expansion (batch 164)

- `web.security_txt` - added bulk target discovery with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_security_txt.py
uv run ruff check src/web/security_txt.py tests/unit/test_security_txt.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/security_txt.py -q
PYTHONPATH=src uv run python -m mago.cli run security_txt example.com -- --targets=example.com,example.org --async --concurrency=2 --checkpoint=st-demo
# pass (exit 0)
```

## Capability expansion (batch 165)

- `web.error_disclosure` - added bulk target audit with checkpoint/resume, rate-limit, and async bounded execution while preserving existing single-target behavior.

Validation:
```bash
uv run pytest -q tests/unit/test_error_disclosure.py
uv run ruff check src/web/error_disclosure.py tests/unit/test_error_disclosure.py
uv run mypy && uv run pytest -q
uv run python -m compileall src/web/error_disclosure.py -q
PYTHONPATH=src uv run python -m mago.cli run error_disclosure example.com -- --targets=https://example.com,https://example.org --async --concurrency=2 --checkpoint=ed-demo
# pass (exit 0)
```
