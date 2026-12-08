# Capability Matrix

Baseline: mago-kit `16e830c`, 2026-12-03.

## Legend

| Status | Meaning |
|---|---|
| `NATIVE` | Implemented in-repo with no required external binary/service protocol dependency beyond normal libraries |
| `PARTIAL` | Implemented, but incomplete, library-backed, API-backed, or narrow in scope |
| `WRAPPER` | Delegates to an external binary/service/SDK as the main capability |
| `ABSENT` | No meaningful implementation in the current tree |

Candidate classification follows [license-matrix.md](licenses/license-matrix.md):
`ADAPTABLE` (permissive), `REFERENCE` (study only), `LIBRARY`, `WRAPPER`, `DATASET`.

## Matrix

| Capability | Current implementation (evidence) | Status | Gap | Verified candidate(s) | License | Priority |
|---|---|---|---|---|---|---|
| CLI base / output envelope | `core/utils/base.py`, `core/utils/output.py`, `core/utils/tool_logging.py` | PARTIAL | No console entry points, inconsistent adoption, legacy `spy_logs` path | `github/spec-kit` (workflow reference only) | MIT | P0 |
| HTTP client/protocol | `core/http_client.py`, `core/http/protocol.py` (native parser), `tools/_lib.py` | PARTIAL | No single native HTTP/1.1 engine; mixed sync/async/subprocess paths | `python-hyper/h11`, `encode/httpx`, `psf/requests` | MIT/BSD/Apache-2.0 | P0 |
| DNS resolution / records | `core/dns/*`, migrated `recon/dns/dns_deep_core.py`, `recon/email_services.py`, `recon/recon_core.py` | NATIVE/PARTIAL | Dependency undeclared; no unified DNS core; no DoH/DoT/DNSSEC workflow | `rthalley/dnspython` | ISC (LICENSE) / NOASSERTION (GitHub) | P0 |
| WHOIS / RDAP | `recon/whois/*.py`, `recon/whois_core.py` uses `python-whois` and subprocess | PARTIAL/WRAPPER | Mixed parsers, undeclared deps, weak normalization | `rthalley/dnspython` (RDNS adjunct), future RDAP client | ISC | P1 |
| Subdomain enumeration | `recon/enum/subdomain_*.py`, crt.sh, optional amass brute | PARTIAL/WRAPPER | amass optional external; low coverage; no passive source registry abstraction | `projectdiscovery/subfinder`, `OWASP/Amass`, `blacklanternsecurity/bbot` | MIT/Apache-2.0/GPL-2.0 | P1 |
| Domain permutation / typosquat | `src/recon/domain/*` deterministic generator + typosquat hook | NATIVE/PARTIAL | No full permutation engine (homoglyph/bitsquat/TLD/dictionary/pHash) | `elceef/dnstwist` | Apache-2.0 | P0 |
| Username enumeration | `recon/enum/username_hunt_core.py` manifest/status v2, local default | NATIVE/PARTIAL | Small site set, no manifest schema, weak false-positive model | `sherlock-project/sherlock`, `soxoj/maigret` | MIT | P0 |
| Person/email/phone OSINT | `recon/person/*`, `recon/email_*`, `osint/phone/*`, `osint/email/*` | PARTIAL | API-key dependent, inconsistent schemas, some modules thin | `sherlock-project/sherlock`, `soxoj/maigret`, `p1ngul1n0/blackbird` (discovered) | MIT | P1 |
| Social OSINT | `osint/social/*.py`, `osint/social_media_core.py` | PARTIAL | Narrow platform coverage; no common entity model | `sherlock-project/sherlock`, `lanmaster53/recon-ng` | MIT/GPL-3.0 | P1 |
| Geospatial / camera OSINT | `osint/overpass_*`, `osint/traffic_cameras*`, `web/geo_enrich.py` | PARTIAL | External APIs, fragile scraping, no normalized POI model | `smicallef/spiderfoot` (reference) | MIT | P2 |
| Dark web / breach monitoring | `osint/dark_web/*`, `intel/feeds/hibp_breach.py` | PARTIAL | Tor/API dependent; limited source coverage; careful OPSEC needed | `ahmia/ahmia-site` not cataloged; `josh0xA/darkdump` (discovered) | MIT (darkdump) | P2 |
| Web probe / crawler / fuzzer | `web/web_probe.py`, `web/fuzzing/web_fuzzer.py`, `web/fuzzing/web_recon_pipeline.py` explicit registry | PARTIAL | Broken pipeline imports; simple fuzzer; no robust crawl/scope engine | `maurosoria/dirsearch`, `s0md3v/Arjun`, `devanshbatham/ParamSpider`, `xnl-h4ck3r/waymore` | GPL/MIT | P0/P1 |
| JS endpoint / secret extraction | `web/js_secrets.py` extract+context+dedupe | NATIVE/PARTIAL | Regex-only, limited context/source-map handling | `GerbenJavado/LinkFinder`, `m4ll0k/SecretFinder` | MIT/GPL-3.0 | P0 |
| OAuth / OIDC / JWT assessment | `web/oauth/oauth_redirect_validator*.py`, `web/oidc_trust_mapper*.py` | PARTIAL | Narrow checks; no JWT parsing/attack simulation engine | `ticarpi/jwt_tool` | GPL-3.0 (reference) | P1 |
| TLS / certificate analysis | `web/tls_probe*.py` | PARTIAL | Passive probe only; limited cipher/cert chain analysis | `nabla-c0d3/sslyze` | AGPL-3.0 (reference) | P1 |
| SQLi / web vuln scanning | `web/fuzzing/sqlmap_wrapper.py` | WRAPPER | External sqlmap binary; no native detection | `sqlmapproject/sqlmap` | GPL-2.0 (reference/wrapper) | P2 |
| Cloud storage misconfig | `cloud/_providers.py`, `cloud/cloud_misconfig.py`, `cloud/cloud_storage_recon.py` | PARTIAL | Limited providers/checks; needs stronger normalization and tests | `prowler-cloud/prowler`, `nccgroup/ScoutSuite` | Apache-2.0/GPL-2.0 | P1 |
| Cloud asset / posture recon | `cloud/cloud_recon*.py` uses boto3/azure/google SDKs | WRAPPER/PARTIAL | Optional SDKs undeclared as extras; narrow coverage | `prowler-cloud/prowler`, `bridgecrewio/checkov`, `Checkmarx/kics` | Apache-2.0 | P1 |
| Network host intel APIs | `net/shodan_api.py`, `net/binaryedge_scan.py`, `net/netlas_scan.py`, `net/zoomeye_scan.py` | PARTIAL | API connectors, uneven error handling, undeclared `shodan` dep | `ivre/ivre` (reference) | GPL-3.0 | P2 |
| Threat intel feeds | `intel/feeds/*.py` (OTX, GreyNoise, HIBP, PhishTank, ThreatFox, URLhaus, Vulners) | PARTIAL | Connectors only; inconsistent caching/schema; no IOC normalization pipeline | `MISP/MISP`, `OpenCTI-Platform/opencti`, `intelowlproject/IntelOwl` | AGPL-3.0 (reference) | P1 |
| IOC / artifact identification | `src/intel/ioc/*` curated identifier/ranking | NATIVE/PARTIAL | No unified IOC extraction, validation, normalization, scoring | `bee-san/pyWhat` | MIT | P0 |
| Secret / leak scanning | `defense/commit_leak_scanner*.py` | PARTIAL | Git-focused; no broad secret rules/entropy/verification workflow | `gitleaks/gitleaks`, `trufflesecurity/trufflehog`, `Yelp/detect-secrets` (not yet cataloged) | MIT/AGPL-3.0/Apache-2.0 | P1 |
| Python SAST / code audit | `src/defense/sast/*` AST rules/scanner | NATIVE/PARTIAL | No AST security rules, plugin model, or SARIF-native scanner | `PyCQA/bandit`, `semgrep/semgrep` | Apache-2.0/LGPL-2.1 | P0 |
| Log analysis / detection | `defense/log_analyzer*.py` | NATIVE/PARTIAL | Nginx-focused; no Sigma/YARA/rule engine | `SigmaHQ/sigma`, `YARA-Rules/rules` | DRL/custom (datasets) | P1 |
| PCAP / protocol parsing | No dedicated module | ABSENT | No packet capture parsing, flow extraction, protocol dissectors | `scapy/scapy`, `kbandla/dpkt`, `fox-it/dissect` | GPL-2.0/BSD/AGPL-3.0 | P1 |
| Binary / RE / exploit dev | `sandbox/lab.py` only teaching | ABSENT | No binary parsing, disassembly integration, ROP/fuzzing workflows | `Gallopsled/pwntools`, `angr/angr`, `NationalSecurityAgency/ghidra`, `radareorg/radare2` | MIT/BSD/GPL | P2 |
| Malware analysis / sandbox | No dedicated module | ABSENT | No static malware triage, YARA scanning, sandbox connector | `mandiant/flare-floss`, `ReFirmLabs/binwalk`, `kevoreilly/CAPEv2` | Apache/MIT/GPL | P2 |
| Active Directory / Windows | No dedicated module | ABSENT | No LDAP/Kerberos/SMB/AD graph capability | `fortra/impacket`, `dirkjanm/BloodHound.py`, `Pennyw0rth/NetExec` | Apache/MIT/BSD | P2 |
| Mobile | No dedicated module | ABSENT | No APK/IPA static analysis or instrumentation workflow | `androguard/androguard`, `MobSF/Mobile-Security-Framework-MobSF` | Apache-2.0/GPL-3.0 | P2 |
| Wireless | No dedicated module | ABSENT | No Wi-Fi/BLE/RF capture or assessment | `aircrack-ng/aircrack-ng`, `derv82/wifite2`, `jopohl/urh` | GPL/MIT/GPL | P3 |
| Firmware / IoT | No dedicated module | ABSENT | No firmware extraction, emulation, or service identification | `ReFirmLabs/binwalk`, `firmadyne/firmadyne` (not yet cataloged) | MIT | P3 |
| Reporting / STIX / MITRE | `core/formatters.py`, `core/stix.py`, `core/mitre.py`, `core/cvss.py` | PARTIAL | Good primitives, but not consistently used across modules | `mitre/cti`, `SigmaHQ/sigma` (mapping reference) | Apache-2.0/DRL | P1 |
| Spec / workflow tooling | No runtime dependency; operator requested cataloging | ABSENT (intentional) | `.specify/` removed previously; no spec-driven workflow in repo | `github/spec-kit` | MIT | P2 |

## Priority rationale

- **P0:** core engines and broken-current-state fixes that unblock many modules.
- **P1:** high-value capability additions where permissive references exist.
- **P2:** domains needing careful external-tool boundaries, large data/rules, or legal/ops review.
- **P3:** hardware/firmware/wireless domains where native pure-Python value is limited.
