# Source Analysis — Inspected Implementations

Inspected on 2026-12-03. Method: shallow clone (`--depth 1`), AST inventory, dependency/license
file reads, and targeted source reads. Line numbers refer to the pinned commit and will drift
upstream.

## Summary

| Repo | Commit | License | Lang | Stars | LOC (py, excl. tests/docs where filtered) | Classification | Primary target in mago-kit |
|---|---|---|---:|---:|---:|---|---|
| PyCQA/bandit | `cc4f8e8` | Apache-2.0 | Python | 8,415 | 25,937 | ADAPTABLE | `src/defense/sast/` |
| python-hyper/h11 | `62c5068` | MIT | Python | 574 | 5,918 | ADAPTABLE | `src/core/http/` |
| rthalley/dnspython | `55c89ed` | ISC (LICENSE) | Python | 2,699 | 63,894 | LIBRARY/ADAPTABLE | `src/core/dns/` |
| bee-san/pyWhat | `eeca660` | MIT | Python | — (corrected URL) | 12,614 | ADAPTABLE | `src/intel/ioc/` |
| devanshbatham/ParamSpider | `c44bdaa` | MIT | Python | 3,217 | 257 | ADAPTABLE | `src/recon/url/` |
| GerbenJavado/LinkFinder | `1debac5` | MIT | Python | 4,486 | 482 | ADAPTABLE | `src/web/js/` |
| sherlock-project/sherlock | `8d04b63` | MIT | Python | 120,555 | 2,182 | ADAPTABLE | `src/recon/enum/` |
| elceef/dnstwist | `3413953` | Apache-2.0 | Python | 5,803 | 3,499 | ADAPTABLE | `src/recon/domain/` |
| androguard/androguard | `581f7a3` | Apache-2.0 | Python | 6,475 | 9,090 | LIBRARY/WRAPPER | `src/mobile/` (future boundary) |
| github/spec-kit | catalog only | MIT | Python | 153,570 | not inspected | REFERENCE/TOOLING | spec workflow reference only |

---

## 1) PyCQA/bandit — Python AST security scanner

- **URL:** https://github.com/PyCQA/bandit
- **Commit:** `cc4f8e8` (2026-11-30)
- **License:** Apache-2.0 (`LICENSE`)
- **Dependencies:** PyYAML, stevedore, rich; dev/test tooling
- **Layout:** `bandit/core/`, `bandit/plugins/`, `bandit/formatters/`, `bandit/cli/`, `tests/`

### Key source paths

| Path | Symbols | Lines | Notes |
|---|---|---:|---|
| `bandit/core/node_visitor.py` | `BanditNodeVisitor` | 16 | AST visitor; dispatches tests by node type (`visit_Call`, `visit_Import`, `visit_FunctionDef`, etc.) |
| `bandit/core/tester.py` | `BanditTester.run_tests`, `report_error` | 17 | Executes plugin tests against context |
| `bandit/core/manager.py` | `BanditManager` | 32 | File discovery, baseline, filtering, result aggregation, output |
| `bandit/core/meta_ast.py` | `BanditMetaAst.add_node` | 11 | Metadata AST support |
| `bandit/plugins/injection_sql.py` | `hardcoded_sql_expressions` | 130 | Example AST security check |
| `bandit/plugins/general_hardcoded_password.py` | `hardcoded_password_string`, `hardcoded_password_funcarg`, `hardcoded_password_default` | 30,150,210 | Password detection patterns |

### Algorithms / behavior

- **AST traversal + plugin dispatch.** NodeVisitor walks Python AST and builds context
  (imports, aliases, qualified names, call names). For relevant node types it calls
  `BanditTester.run_tests(context, node_type)`.
- **Plugin registry.** Plugins are discovered/loaded (stevedore/extension loader in core) and
  executed as test functions receiving context.
- **Issue model.** Findings carry severity/confidence, line/range, test id, and text.
- **Formatters.** JSON, SARIF, CSV, XML, YAML, screen/text, custom; useful pattern for
  mago-kit's existing formatter layer.
- **Baseline/filtering.** Manager can suppress known findings and filter by severity/confidence.

### Extraction opportunity

- **ADAPTABLE.** Build `src/defense/sast/python_ast.py` with:
  - AST visitor + context builder (imports, aliases, call names).
  - Simple plugin registry (decorator or explicit list; avoid stevedore initially).
  - Rule set for dangerous calls (`eval/exec/subprocess.shell=True`, hardcoded secrets,
    weak hashes, insecure temp files, unsafe YAML/deserialization).
  - Output via `core.formatters` / SARIF.
- **Do not copy blindly.** Bandit is Apache-2.0; preserve attribution/NOTICE if substantial code
  is adapted. Reimplement minimal core if easier than carrying plugin infra.

### Risks

- Bandit is Python-only; mago-kit needs polyglot later.
- Plugin compatibility and false positives require curated tests.
- stevedore dependency is unnecessary for initial core.

---

## 2) python-hyper/h11 — sans-IO HTTP/1.1 protocol

- **URL:** https://github.com/python-hyper/h11
- **Commit:** `62c5068` (2025-04-24)
- **License:** MIT (`LICENSE.txt`)
- **Dependencies:** stdlib only (runtime)
- **Layout:** `h11/_connection.py`, `_state.py`, `_events.py`, `_headers.py`, `_readers.py`,
  `_writers.py`, `_util.py`, `tests/`

### Key source paths

| Path | Symbols | Lines | Notes |
|---|---|---:|---|
| `h11/_connection.py` | `Connection`, `NEED_DATA`, `PAUSED` | 151 | Sans-IO connection: `receive_data`, `next_event`, `send`, state properties |
| `h11/_state.py` | `CLIENT`, `SERVER`, `IDLE`, `DONE`, `MUST_CLOSE`, `ConnectionState` | 134-365 | Explicit HTTP/1.1 event/state machine |
| `h11/_events.py` | `Request`, `InformationalResponse`, `Response`, `Data`, `EndOfMessage`, `ConnectionClosed` | 32+ | Typed protocol events |
| `h11/_headers.py` | `Headers`, `normalize_and_validate`, `get_comma_header`, `set_comma_header`, `has_expect_100_continue` | 77+ | Header normalization and validation |
| `h11/_readers.py` | `ContentLengthReader`, `ChunkedReader`, `Http10Reader` | 122+ | Body framing readers |
| `h11/_writers.py` | `write_headers`, `write_request`, `write_any_response`, body writers | 22+ | Serialization/framing writers |

### Algorithms / behavior

- **Sans-IO state machine.** `ConnectionState.process_event()` validates transitions by role
  (CLIENT/SERVER). Connection exposes `receive_data()`/`next_event()` for parsing and
  `send()`/`start_next_cycle()` for writing.
- **HTTP/1.1 framing.** Supports Content-Length, chunked encoding, HTTP/1.0 body EOF, keep-alive,
  100-continue, upgrade/switch proposals.
- **Strict header normalization.** Validates field names/values and manages comma headers.
- **No I/O, no sockets.** Can be embedded in sync/async/proxy scanners.

### Extraction opportunity

- **ADAPTABLE.** Use h11 as the protocol core for mago-kit's future HTTP engine:
  - `src/core/http/protocol.py`: thin wrapper over h11 events/state.
  - `src/core/http/client.py`: sync client first; async later.
  - Benefits: precise request/response parsing, redirect handling, connection reuse, proxy/TLS
    layering without tying to requests internals.
- **Alternative:** depend on h11 directly (MIT, small). Prefer dependency first; vendor/adapt
  only if we need custom behavior.

### Risks

- HTTP/2/3 not covered.
- Sans-IO requires careful integration with sockets/TLS/proxies.
- Need robust tests for malformed responses and OPSEC proxying.

---

## 3) rthalley/dnspython — DNS toolkit

- **URL:** https://github.com/rthalley/dnspython
- **Commit:** `55c89ed` (2026-11-29)
- **License:** ISC (`LICENSE`); GitHub metadata reports `NOASSERTION` — mismatch noted
- **Dependencies:** stdlib core; optional extras for DNSSEC/QUIC/DoH/idna
- **Layout:** large package; key modules `dns/resolver.py`, `dns/query.py`, `dns/message.py`,
  `dns/name.py`, `dns/dnssec.py`, `dns/rdtypes/`

### Key source paths

| Path | Symbols | Lines | Notes |
|---|---|---:|---|
| `dns/resolver.py` | `Resolver`, `resolve`, `resolve_address`, `resolve_name`, `query`, cache classes | 1245+ | Stub resolver, caching, nameserver config, search, timeout/lifetime |
| `dns/query.py` | `https`, `udp`, `udp_with_fallback`, `tcp`, `tls`, `quic` | 431+ | Transport implementations, including DoH/DoT/DoQ |
| `dns/message.py` | `Message`, `from_wire`, sections, EDNS/TSIG handling | 163+ | DNS wire/message parsing/building |
| `dns/name.py` | `Name`, IDNA, label validation, comparison | 52+ | DNS name model and validation |
| `dns/dnssec.py` | `validate`, `sign`, key/DS/NSEC3 helpers | 77+ | DNSSEC primitives |

### Algorithms / behavior

- **Resolver orchestration.** Handles nameserver rotation, caching, search domains, timeouts,
  retries, EDNS, TCP fallback.
- **Multiple transports.** UDP/TCP/TLS/HTTPS/QUIC query helpers.
- **Message/name correctness.** Strong wire-format parsing and DNS name semantics.
- **DNSSEC.** Validation/signing/DS/NSEC3 support.

### Extraction opportunity

- **LIBRARY first, ADAPTABLE for thin wrappers.** dnspython should become the declared DNS engine
  behind mago-kit interfaces:
  - `src/core/dns/resolver.py`: normalized query results, TTL/cache, timeout policy.
  - `src/core/dns/records.py`: A/AAAA/CNAME/MX/TXT/NS/SOA/SRV/CAA helpers.
  - `src/core/dns/security.py`: DNSSEC/SPF/DMARC/DKIM checks built on top.
- Replace raw `dns.resolver` imports in `recon/email_services.py`, `recon/dns/dns_deep_core.py`,
  `recon/recon_core.py` with a declared, tested wrapper.

### Risks

- Large dependency surface; optional crypto extras may be needed for DNSSEC/DoH.
- License metadata mismatch (NOASSERTION vs ISC LICENSE) requires recorded verification.
- Need OPSEC/Tor-compatible transport strategy (DNS over TCP/Tor or DoH through proxy).

---

## 4) bee-san/pyWhat — identifier / regex + validation + ranking

- **URL:** https://github.com/bee-san/pyWhat (corrected from `pyWhat/pyWhat`)
- **Commit:** `eeca660` (2026-11-05)
- **License:** MIT (`LICENSE`)
- **Dependencies:** click, rich; dev deps in requirements.in; also has Rust/Cargo components
- **Layout:** `pywhat/identifier.py`, `regex_identifier.py`, `ranking.py`, `magic_numbers.py`,
  `Data/` regex corpus, `validators/`

### Key source paths

| Path | Symbols | Lines | Notes |
|---|---|---:|---|
| `pywhat/identifier.py` | `Identifier.identify`, `identify_inputs`, `iter_identify` | 72 | Orchestrates file/text identification, magic numbers, regex matches |
| `pywhat/regex_identifier.py` | `RegexIdentifier.check`, `iter_check` | 59 | Applies regex corpus, boundaryless mode, validators/processors, children extraction |
| `pywhat/ranking.py` | `inside_word`, `mark_fragments`, `most_likely_first`, `select`, `top_matches` | 52+ | Rarity-based ranking and fragment suppression |
| `pywhat/magic_numbers.py` | `get_magic_nums`, `check_magic_nums` | 6 | File signature detection |
| `pywhat/validators/network.py` | `VALIDATORS` dict | 1+ | Checksum/validation hooks for network identifiers |

### Algorithms / behavior

- **Regex identification.** Loads regex corpus with names/tags/rarity/exploit hints; scans text and
  files; supports boundaryless mode.
- **Validation/processors.** Matches can be filtered/validated by type-specific validators and
  post-processed (children extraction, description enrichment).
- **Rarity ranking.** `mark_fragments()` demotes matches inside words/longer matches; ranking uses
  rarity/likelihood and can return top-N/percentage.
- **File signatures.** Magic number detection for files before regex scanning.

### Extraction opportunity

- **ADAPTABLE.** Build `src/intel/ioc/identifier.py`:
  - Normalize IOC types: IP, domain, URL, email, hash, CVE, JWT, AWS key, private key, crypto addr.
  - Use small curated regex set first; add validators and rarity scoring.
  - Emit mago-kit findings with confidence/rationale, not just raw regex hits.
- **Do not import pyWhat runtime wholesale.** Avoid click/rich coupling; keep data files small and
  review license/attribution for copied regex corpus entries.

### Risks

- Large regex corpus can create false positives and maintenance burden.
- Some identifiers are noisy without validators.
- Upstream has Rust/Python hybrid layout; pin exact data/source provenance if adapted.

---

## 5) devanshbatham/ParamSpider — Wayback parameter mining

- **URL:** https://github.com/devanshbatham/ParamSpider
- **Commit:** `c44bdaa` (2026-03-07)
- **License:** MIT (`LICENSE`)
- **Dependencies:** requests/colorama (simple)
- **Layout:** `paramspider/main.py`, `paramspider/client.py`

### Key source paths

| Path | Symbols | Lines | Notes |
|---|---|---:|---|
| `paramspider/main.py` | `has_extension`, `clean_url`, `clean_urls`, `fetch_and_clean_urls`, `main` | 24+ | Wayback CDX fetch, URL cleaning, query placeholdering, output to results file |
| `paramspider/client.py` | `load_user_agents`, `fetch_url_content` | 15 | HTTP fetch helper |

### Algorithms / behavior

- **Wayback CDX query.** Fetches `web.archive.org/cdx/search/cdx?url=<domain>/*&output=txt&collapse=urlkey&fl=original`.
- **Noise reduction.** Drops static extensions (images/fonts/js/css/etc.), normalizes ports.
- **Parameter canonicalization.** Replaces query parameter values with placeholder (`FUZZ`) and
  deduplicates.
- **Output.** Writes URLs with query strings to `results/<domain>.txt`.

### Extraction opportunity

- **ADAPTABLE.** Reimplement as `src/recon/url/wayback_params.py`:
  - Input: domain/scope.
  - Sources: Wayback CDX first; later Common Crawl/OTX/urlscan.
  - Output: normalized URL records, parameter names, sample URLs, source metadata.
  - Integrate with `core.http_client` and OPSEC/proxy settings; no writing to cwd by default.

### Risks

- Wayback rate limits and noisy/old data.
- Aggressive extension filtering can drop interesting endpoints.
- Needs scope validation to avoid crawling out-of-scope archives.

---

## 6) GerbenJavado/LinkFinder — JS endpoint extraction

- **URL:** https://github.com/GerbenJavado/LinkFinder
- **Commit:** `1debac5` (2024-04-13)
- **License:** MIT (`LICENSE`)
- **Dependencies:** `jsbeautifier`
- **Layout:** single-file `linkfinder.py` plus template/README

### Key source paths

| Path | Symbols | Lines | Notes |
|---|---|---:|---|
| `linkfinder.py` | `regex_str` | 22 | Large regex for URLs, relative paths, REST-like endpoints, files |
| `linkfinder.py` | `parser_input`, `send_request` | 81,119 | URL/file/burp input handling and fetching |
| `linkfinder.py` | `getContext` | 149 | Captures surrounding context around match |
| `linkfinder.py` | `parser_file`, `cli_output`, `html_save`, `check_url` | 185+ | Extraction, output, dedupe/filtering |

### Algorithms / behavior

- **Regex endpoint mining.** Searches JS/text for absolute URLs, relative paths, endpoint+extension,
  REST paths, and parameterized paths.
- **Context capture.** Returns nearby text around match for analyst review.
- **Input modes.** URL, file, folder glob, Burp XML, view-source.
- **Beautify-then-scan.** Uses jsbeautifier to improve regex matches on minified JS.

### Extraction opportunity

- **ADAPTABLE.** Fold into `src/web/js/`:
  - Merge with existing `web/js_secrets.py`.
  - Separate extractors: endpoints, secrets, cloud URLs, sourcemaps, API keys.
  - Add source URL, line/offset, context, confidence, and dedupe.
  - Optional `jsbeautifier`; fallback to raw scan.

### Risks

- Regex-only extraction has false positives/negatives.
- Stale repo (last push 2024-04-13).
- Must avoid executing JS; static analysis only.

---

## 7) sherlock-project/sherlock — username reconnaissance

- **URL:** https://github.com/sherlock-project/sherlock
- **Commit:** `8d04b63` (2026-12-02)
- **License:** MIT (`LICENSE`)
- **Dependencies:** requests, requests-futures, PySocks, pandas/openpyxl, stem, certifi, colorama
- **Layout:** `sherlock_project/sherlock.py`, `sites.py`, `resources/data.json`,
  `resources/data.schema.json`

### Key source paths

| Path | Symbols | Lines | Notes |
|---|---|---:|---|
| `sherlock_project/sherlock.py` | `SherlockFuturesSession`, `get_response`, `interpolate_string`, `check_for_parameter`, `multiple_usernames`, `sherlock` | 50+ | Concurrent probing, response classification, username variants |
| `sherlock_project/sherlock.py` | site loop / request assembly | ~260+ | Headers, URL interpolation, regexCheck, error types, result model |
| `sherlock_project/sites.py` | `SiteInformation`, `SitesInformation` | 17,80 | Loads manifest from remote/local JSON, NSFW exclusions, site metadata |
| `sherlock_project/resources/data.json` | site manifest | — | Large per-site detection schema (not fully audited) |

### Algorithms / behavior

- **Manifest-driven probes.** Each site defines URL template, claim/unclaim indicators, error type,
  regex constraints, headers, NSFW flag.
- **Concurrent requests.** Uses `requests-futures` session with bounded workers.
- **Response classification.** Distinguishes found/not found/illegal/unknown via HTTP status,
  message/error patterns, and exception classes.
- **Username variants.** Supports `{?}` symbol substitution (`_`, `-`, `.`).
- **Data freshness.** Default manifest can be fetched remotely; local schema exists.

### Extraction opportunity

- **ADAPTABLE.** Improve `src/recon/enum/username_hunt*.py`:
  - Adopt manifest schema (`url`, `errorType`, `errorMsg`, `regexCheck`, `headers`, claim hints).
  - Add explicit `QueryStatus` enum and false-positive controls.
  - Keep data source local/pinned by default; remote updates opt-in.
  - Preserve OPSEC: Tor/proxy, rate limiting, no aggressive parallelism by default.

### Risks

- Site manifests rot quickly; false positives are common.
- Remote manifest fetch is a supply-chain/integrity risk; pin hashes or vendor snapshot.
- Some sites block automated probes; need polite defaults and legal caution.

---

## 8) elceef/dnstwist — domain permutation engine

- **URL:** https://github.com/elceef/dnstwist
- **Commit:** `3413953` (2025-04-15)
- **License:** Apache-2.0 (`LICENSE`)
- **Dependencies:** geoip2, dnspython, ppdeep, py-tlsh, tld, idna
- **Layout:** single main `dnstwist.py` plus dictionaries/webapp/docs

### Key source paths

| Path | Symbols | Lines | Notes |
|---|---|---:|---|
| `dnstwist.py` | `Fuzzer` | 503 | Domain permutation generation; many fuzz algorithms |
| `dnstwist.py` | `Permutation`, `Scanner`, `Format` | 370,899,1169 | Data model, DNS/HTTP/banner scanning, output formats |
| `dnstwist.py` | `_bitsquatting`, `_homoglyph`, `_hyphenation`, `_insertion`, `_omission`, `_repetition`, `_replacement`, `_subdomain`, `_transposition`, `_vowel_swap`, `_addition`, `_dictionary`, `_tld`, `_cyrillic` | 715+ | Permutation algorithms |
| `dnstwist.py` | `pHash`, `HeadlessBrowser` | 406,427 | Optional screenshot/perceptual hash similarity |
| `dnstwist.py` | `run`, CLI parsing | 1250+ | Orchestration and output |

### Algorithms / behavior

- **Permutation generation.** Deterministic string/domain transforms: bitsquatting, homoglyph/IDN,
  hyphenation, insertion, omission, repetition, replacement, subdomain, transposition, vowel swap,
  plural/addition, dictionary, TLD swap.
- **IDN/TLD-aware glyphs.** Glyph tables by TLD/language; punycode handling.
- **Enrichment/scanning.** Optional DNS resolution, WHOIS, MX, banners, GeoIP, screenshot pHash.
- **Output formats.** JSON/CSV/list/CLI table.

### Extraction opportunity

- **ADAPTABLE.** High-value for mago-kit `src/recon/domain/permutations.py`:
  - Port permutation algorithms as pure functions with tests and deterministic ordering.
  - Keep enrichment optional and separate from generation.
  - Reuse existing `web/typosquat` module as consumer, not as the generator.
  - Avoid bundling heavy optional deps (ppdeep/tlsh/geoip2/headless browser) in core.

### Risks

- IDN/homoglyph handling has security/normalization edge cases.
- Screenshot/pHash and GeoIP features add heavy dependencies.
- Generated domains can be large; need limits and scope controls.

---

## 9) androguard/androguard — Android analysis API (wrapper over Rust crates)

- **URL:** https://github.com/androguard/androguard
- **Commit:** `581f7a3` (2026-10-25)
- **License:** Apache-2.0 (`LICENCE`)
- **Dependencies:** `apkparser-ag @ git+https://github.com/androguard/apk-parser.git`,
  `dexparser-ag @ git+https://github.com/androguard/dex-parser.git`, `axml>=0.0.2`, `rich>=14.0.0`
- **Layout:** `androguard/core/apk.py`, `dex.py`, `axml.py` are thin wrappers; `misc.py`,
  `cli/`, `mcp/`, examples, docs

### Key source paths

| Path | Symbols | Lines | Notes |
|---|---|---:|---|
| `androguard/core/apk.py` | re-exports `APK`, `FileNotPresent`, options | 1+ | Wrapper over `apkparser` (external package, Rust-backed) |
| `androguard/core/dex.py` | re-exports `DEX`, `DEXHelper`, `ClassHelper` | 1+ | Wrapper over `dexparser` (PyO3/Rust core) |
| `androguard/core/axml.py` | re-exports `ARSCParser`, `AXMLPrinter` | 1+ | Wrapper over `axml` Python library |
| `androguard/misc.py` | `AnalyzeAPK`, `AnalyzeDex`, `clean_file_name` | 18+ | Convenience analysis API |
| `androguard/cli/main.py` | CLI commands | — | User-facing CLI; not audited deeply |

### Algorithms / behavior

- **Not a pure-Python parser core.** Key parsing is delegated to external packages, some Rust-backed.
- **Convenience layer.** Provides stable Python API/CLI around APK/DEX/AXML parsing.
- **Ecosystem direction.** Repo notes apk-parser/dex-parser/axml as modular dependencies.

### Extraction opportunity

- **LIBRARY/WRAPPER, not NATIVE extraction.** Do not copy into mago-kit as native code.
- Possible future: `src/mobile/` adapter that shells out to androguard CLI or imports it as an
  optional extra in an isolated environment.
- Use as reference for mobile artifact model: manifest, permissions, certificates, DEX classes,
  strings, resources.

### Risks

- Dependency chain includes git dependencies and Rust/PyO3 packages; license/build review needed.
- Not suitable for mago-kit's “native engine” goal.
- Mobile analysis is P2/P3; avoid premature integration.

---

## 10) github/spec-kit — spec-driven development toolkit (catalog only)

- **URL:** https://github.com/github/spec-kit
- **Status:** **not source-inspected** in this pass; metadata only
- **License:** MIT (GitHub metadata)
- **Stars / last push:** 153,570 / 2026-12-02
- **Classification:** REFERENCE / TOOLING

### Why included

Operator requested adding spec-kit to the research/catalog. It is relevant as development
methodology (specs, plans, task structure), not as a security capability.

### Decision

- Keep in catalog and license matrix.
- Do **not** add `.specify/`, agent workflows, or runtime dependencies.
- If adopted later, limit to human-readable spec templates/checklists that fit mago-kit's
  CLI-only, no-orchestration constraints.
