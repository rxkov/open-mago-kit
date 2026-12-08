# Extraction Backlog

Prioritized, testable work derived from the 2026-12-03 research pass.  
Status labels: `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`.

## Rules

- **Permissive-only adaptation.** Copy/adapt code only from MIT/BSD/Apache/ISC/MPL-compatible
  sources after license verification and attribution.
- **Copyleft = reference.** GPL/AGPL/LGPL repos are study sources or isolated external tools,
  not proprietary core code.
- **No empty scaffolding.** Create directories/modules only when implementing.
- **Tests first for ports.** Add characterization tests before copying behavior.
- **CLI-only.** No agents, TUI, bounty/report workflow, or LLM orchestration.
- **Wrappers stay labeled.** External binaries/services are adapters, not native engines.

## P0 — stabilize and build core engines

| ID | Status | Capability | Source(s) | License | Target | Work | Tests / acceptance | Effort |
|---|---|---|---|---|---|---|---|---|
| P0-01 | DONE | Broken pipeline | current repo | n/a | `src/web/fuzzing/web_recon_pipeline.py` | Remove stale `spy_discovery`/`spy_runner` imports; replace with explicit phase registry or retire module behind clear error; update docs | `python3 -m compileall src`; unit test for phase registry/import; `--help`/module import smoke | S |
| P0-02 | DONE | Dependency hygiene | current repo + dnspython | ISC | `pyproject.toml`, affected modules | Declare or extra-gate `dnspython`, `shodan`, `python-whois`, `Pillow/imagehash`, `playwright`, cloud SDKs; lazy-import optional deps; regenerate lock | `pip install -e .` minimal succeeds; optional extras import smoke; CI matrix for core+extras | M |
| P0-03 | DONE | DNS core consolidation | rthalley/dnspython | ISC | `src/core/dns/` (new on implementation) | Wrap resolver/query/records behind mago-kit interface: A/AAAA/CNAME/MX/TXT/NS/SOA, timeout/retry, cache, normalized errors | Unit tests with mocked resolver; replace direct `dns.resolver` imports in 3 modules; no undeclared dns import | M |
| P0-04 | DONE | HTTP/1.1 protocol engine | python-hyper/h11 | MIT | `src/core/http/` | Add protocol wrapper over h11 or adapt minimal state machine; integrate with sync client and OPSEC proxy/TLS | Tests for request/response parsing, chunked/body framing, keep-alive, malformed input | L |
| P0-05 | DONE | IOC/type identification | bee-san/pyWhat | MIT | `src/intel/ioc/` | Curated regex+validator identifier for IP/domain/url/email/hash/cve/jwt/cloud keys; rarity/confidence scoring; dedupe/fragments | Fixtures for true/false positives; JSON output schema; no click/rich runtime dependency | M |
| P0-06 | DONE | Domain permutation engine | elceef/dnstwist | Apache-2.0 | `src/recon/domain/` | Reimplement pure permutation algorithms: bitsquat, homoglyph, hyphenation, insertion, omission, repetition, replacement, subdomain, transposition, vowel swap, addition, dictionary, TLD | Deterministic tests per algorithm; punycode/IDN edge cases; limit controls | M |
| P0-07 | DONE | Username enumeration v2 | sherlock-project/sherlock | MIT | `src/recon/enum/username_hunt*.py` | Add manifest schema, status enum, regexCheck, headers, false-positive exclusions; pin local data snapshot; rate limit | Tests with mocked HTTP responses; schema validation; no remote manifest fetch by default | M |
| P0-08 | DONE | JS endpoint extraction | GerbenJavado/LinkFinder | MIT | `src/web/js/` or extend `web/js_secrets.py` | Merge endpoint regex + context capture with existing secret scanner; normalize/dedupe findings; optional beautify | Tests on minified JS fixtures; no JS execution; output includes source/context/confidence | S |
| P0-09 | DONE | Wayback parameter mining | devanshbatham/ParamSpider | MIT | `src/recon/url/` | Native Wayback CDX client, URL canonicalization, param placeholdering, scope filter, structured output | Mocked CDX tests; dedupe/extension filter tests; no file writes outside explicit output | S |
| P0-10 | DONE | Python SAST engine | PyCQA/bandit | Apache-2.0 | `src/defense/sast/` | Minimal AST visitor + rule registry; rules for eval/exec, subprocess shell, pickle/yaml load, weak hashes, hardcoded secrets | Tests per rule on vulnerable/safe snippets; SARIF/JSON output via core formatters | M |

## P1 — high-value capability expansion

| ID | Status | Capability | Source(s) | License | Target | Work | Acceptance | Effort |
|---|---|---|---|---|---|---|---|---|
| P1-01 | DONE | Secret scanning | gitleaks (MIT), detect-secrets (Apache-2.0); trufflehog reference only | mixed | `src/defense/secrets/` | Rule-based + entropy scan for files/git history; verification hooks optional and explicit | Fixture repo tests; false-positive controls; no AGPL code copied | M |
| P1-02 | DONE | TLS/cert deep probe | sslyze reference, stdlib ssl/cryptography | AGPL ref | `src/web/tls/` | Native cert chain parsing, expiry, hostname/SAN, protocol/cipher inventory via stdlib/allowed libs | Offline cert fixture tests; no AGPL code copy | M |
| P1-03 | DONE | Cloud posture checks | prowler/checkov | Apache-2.0 | `src/cloud/posture/` | Select small, high-signal checks; normalize findings to core schema | Mocked cloud config tests; optional cloud SDK extras | L |
| P1-04 | DONE | PCAP/protocol parsing | kbandla/dpkt, fox-it/dissect, scapy reference | BSD/AGPL/GPL ref | `src/net/packet/` | Start with dpkt/dissect-compatible parsing for PCAP, DNS, HTTP, TLS metadata | PCAP fixture tests; no GPL runtime copy | L |
| P1-05 | DONE | Threat intel normalization | MISP/OpenCTI reference | AGPL ref | `src/intel/normalize/` | Common IOC schema, feed dedupe, STIX 2.1 mapping, confidence scoring | Schema tests; connectors remain optional/external | M |
| P1-06 | DONE | Subdomain passive source registry | subfinder/bbot reference; crt.sh/wayback native | MIT/GPL ref | `src/recon/domain/` | Pluggable passive sources with rate limits, caching, source provenance | Mocked API tests; no copyleft code | M |
| P1-07 | DONE | OAuth/JWT audit | jwt_tool reference | GPL ref | `src/web/auth/` | Native JWT parse/validate, claim checks, redirect/OIDC misconfig checks | Fixture token tests; no exploit payload generation beyond detection | M |
| P1-08 | DONE | AD connector boundary | impacket/BloodHound.py/NetExec | mixed | `src/adapters/ad/` | Define external adapter interface; no embedded exploitation | Adapter contract tests; explicit wrapper labeling | L |

## P2 — specialized domains / external boundaries

| ID | Status | Capability | Source(s) | License | Target | Notes | Effort |
|---|---|---|---|---|---|---|---|
| P2-01 | DONE | Mobile analysis adapter | androguard, MobSF | Apache/GPL | `src/adapters/mobile/` | androguard deps include git/Rust packages; verify licenses; MobSF reference only | L |
| P2-02 | DONE | Binary triage adapters | binwalk, flare-floss, pwntools, angr | MIT/Apache/BSD | `src/adapters/binary/` | Native metadata/parsing first; heavy RE tools as optional adapters | L |
| P2-03 | DONE | Malware/sandbox connectors | CAPEv2, YARA rules | NOASSERTION/GPL/data | `src/intel/malware/` | Do not copy unresolved/copy-left cores; connector-only until reviewed | L |
| P2-04 | DONE | Wireless assessment | aircrack-ng, wifite2, urh | GPL/MIT | external adapters | Hardware-dependent; keep outside core | XL |
| P2-05 | DONE | Firmware pipeline | binwalk, firmadyne reference | MIT/GPL | external adapters | Emulation/hardware heavy; separate lab environment | XL |

## Not now / explicit boundaries

| Item | Reason |
|---|---|
| Ghidra / radare2 embedding | external platforms, heavy deps, GPL/licensing/UI boundaries; integrate as optional adapters |
| Metasploit / routersploit / sqlmap native reimplementation | huge scope; keep wrapper/reference until specific checks are natively justified |
| MobSF / MISP / OpenCTI / CAPE core copy | AGPL/GPL/NOASSERTION or service-scale systems; connector/reference only |
| Agent/TUI/LLM orchestration | out of scope by project directive |
| Authorization gates / bounty/report workflows | explicitly excluded by project directive |
| Wireless/firmware native engines | hardware and lab dependencies; low ROI for pure-Python core now |

## 2026-12-03 implementation delta (this session)

| Item | Status | Files | Notes |
|---|---|---|---|
| CLI baseline | DONE | `src/mago/cli.py`, `src/mago/__main__.py`, `pyproject.toml`, `README.md` | `mago-kit list/run`; ToolBase + script-style discovery |
| Native web vuln indicators | DONE | `src/web/vuln_scan.py`, `tests/unit/test_web_vuln_scan.py` | Non-destructive reflected XSS/error SQLi/open redirect/path traversal indicators |
| Native dir discovery | DONE | `src/web/dir_discover.py`, `tests/unit/test_dir_discover.py` | Threaded common-path discovery, wordlist flag |
| ToolMeta compatibility | DONE | `src/core/utils/base.py` | Added `credit_cost` default field used by existing tools |

## Suggested execution order

1. **P0-01, P0-02** — make the repo honest and installable.
2. **P0-03, P0-05, P0-06** — DNS/IOC/domain engines unlock recon/intel quality.
3. **P0-07, P0-08, P0-09** — improve recon/web discovery with small permissive ports.
4. **P0-04, P0-10** — larger core work: HTTP protocol and AST SAST.
5. **P1** — only after tests, dependency policy, and module interfaces stabilize.
