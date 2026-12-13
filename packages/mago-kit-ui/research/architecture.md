# Architecture

## Baseline

- **Repository:** sibling `mago-kit` checkout
- **Commit:** `16e830c` — `refactor(toolkit): package layout, tool logging, tests and lint cleanup`
- **Date:** 2026-12-03
- **Package:** `mago-kit==0.1.0`, `requires-python>=3.11`, `license=Proprietary`
- **Source root:** `src/` (`pythonpath=["src"]` in pytest, `where=["src"]` in setuptools)
- **Import scheme:** top-level domains (`from core...`, `from recon...`), not `kit.*`
- **Tests:** 14 unit files, 76 tests passing, 28% branch coverage
- **LOC:** 14,751 Python lines across 155 modules

## Current domain layout

| Domain | Files | LOC | Classes | Functions | Role |
|---|---:|---:|---:|---:|---|
| `core` | 19 | 2,099 | 18 | 55 | Base classes, config, output, logging, OPSEC, scoring, cache, MITRE/STIX |
| `recon` | 37 | 3,630 | 10 | 104 | DNS, WHOIS, subdomains, ASN/BGP, person/email, username, temporal OSINT |
| `osint` | 37 | 3,365 | 10 | 107 | CPF, dark web, social, cameras, pastes, phone, screenshots, records |
| `web` | 24 | 2,331 | 12 | 64 | Audits, JS secrets, OAuth/OIDC, TLS, typosquat, fuzzing, exif/pHash |
| `net` | 8 | 583 | 4 | 16 | Shodan/BinaryEdge/Netlas/ZoomEye, DNS exfil, SSH pivot |
| `cloud` | 8 | 619 | 0 | 20 | Cloud storage misconfig, cloud recon, provider checks |
| `defense` | 9 | 895 | 1 | 29 | Log analysis, leak scanning, anti-forensics, credential/capture tools |
| `intel` | 10 | 994 | 4 | 27 | Threat feeds, IOC checks, Vulners, threat actor lookup |
| `tools` | 1 | 134 | 0 | 3 | Shared OPSEC primitives (`_lib.py`) |
| `sandbox` | 1 | 98 | 1 | 0 | Local-only teaching sandbox |
| `src/__init__.py` | 1 | 3 | 0 | 0 | Package marker |

Top-level directories under `src/` are namespace packages (no `__init__.py`) except
`src/__init__.py`. Many subpackages also lack `__init__.py`.

## Execution model

### Tool contract

- `core.utils.base.ToolBase` defines the current CLI contract: `meta()`, `execute(target, flags)`,
  `parse_args()`, `emit_result()`, `main()`.
- `core.base` re-exports the real `ToolBase/ToolMeta/ToolResult` and has a fallback dataclass
  implementation to preserve entrypoint resilience.
- `core.utils.output.emit_result()` emits a canonical envelope with `tool`, `target`,
  `timestamp`, `score`, `data`, optional `findings`, and optional `flags`.
- `core.utils.tool_logging.ToolLogger` emits structured JSON lines to stderr and
  `~/.mago/spy_logs/<tool>/...`; the logger module name is `tool`, but the log directory still
  says `spy_logs` (legacy path name).

### OPSEC

- `core.opsec` provides Tor verification, evidence chains, and pipeline helpers.
- `tools._lib` provides shared OPSEC helpers including `opsec_curl`, `opsec_get_json`,
  and `verify_tor`.
- Network tooling is expected to default to OPSEC-safe behavior; modules that reach the network
  must not silently bypass Tor/proxy controls.

### Testing and packaging

- `pytest` is configured with `pythonpath=["src"]`, `-q`, `timeout=30`, and `asyncio_mode=auto`.
- CI runs `ruff check .`, unit tests, coverage, and package build.
- `pyproject.toml` declares runtime deps `aiohttp`, `requests`, `pyyaml`; optional `socks`;
  dev deps for pytest/ruff/mypy.
- There are no `[project.scripts]` console entry points. Scripts are run as module files.

## Verified findings

### P0 defects / debt

| Finding | Evidence | Impact |
|---|---|---|
| Broken dynamic pipeline imports (fixed P0-01) | `src/web/fuzzing/web_recon_pipeline.py:24-25` imports `spy_discovery` and `spy_runner`; neither module exists in `src/` | `WebReconPipeline.execute()` will fail at runtime |
| Stale legacy naming | `src/core/consts.py:1` says “Shared constants for all spy tools.”; log dir is `~/.mago/spy_logs/` | confusing brand/legacy residue |
| Undeclared runtime imports | `dns` used in 3 modules, `shodan`, `whois`, `imagehash/PIL`, `playwright`, `boto3/botocore/azure/google`, `spy_discovery/spy_runner` | clean installs/CI can fail; behavior depends on ambient environment |
| No console entry points / README | `pyproject.toml` has no `[project.scripts]`; repo root has no `README.md` | poor discoverability; packaging not user-ready |
| Wrapper-heavy capability areas | `sqlmap_wrapper.py`, `subfinder_wrapper.py`, subprocess `amass` fallback, external binary probes | limited native capability; weak portability and OPSEC control |
| Low coverage | 28% branch coverage; 1,300 uncovered statements | refactors and extractions are risky without characterization tests |

### Structural observations

- **HTTP/DNS are fragmented.** HTTP access appears through `requests`, `aiohttp`,
  `core.http_client`, `tools._lib.opsec_curl`, and direct subprocess `curl` calls.
- **DNS is library-backed but undeclared.** `dnspython` is imported by recon modules but not in
  `pyproject.toml` dependencies.
- **Subprocess is common.** 19 modules make `subprocess.run` calls. Some are legitimate wrappers
  (git, system tools, external scanners), others should become native engines.
- **Duplicated core modules exist.** Examples: `recon/recon_core.py` and
  `recon/enum/subdomain_enum_core.py` overlap with DNS/subdomain logic; WHOIS and DNS have
  multiple core variants.
- **No native protocol engines.** There is no first-class HTTP/1.1 state machine, DNS message
  engine, TLS parser, packet parser, or binary parser in core.
- **No high-risk capability domains.** Binary exploitation, malware detonation, AD exploitation,
  mobile instrumentation, wireless drivers, and firmware emulation are absent or external-only.

## Current dependency reality

Declared runtime dependencies:

- `aiohttp>=3.9`
- `requests>=2.31`
- `pyyaml>=6.0.3`
- optional `aiohttp-socks>=0.8`

Actual non-stdlib imports observed in `src/` (excluding first-party domains): `requests`, `dns`,
`aiohttp`, `aiohttp_socks`, `shodan`, `yaml`, `imagehash`, `PIL`, `playwright`, `boto3`,
`botocore`, `azure`, `google`, `whois`, `spy_discovery`, `spy_runner`.

Policy implication: every external import must be either declared, lazily optional behind an
extra, or removed.

## Proposed target architecture

Do not create these directories until code lands in them. The target is a direction, not empty
scaffolding.

```text
src/
  core/
    config/ output/ logging/ errors/ opsec/
    http/        # client, h11 protocol, retries, caching, redirects
    dns/         # resolver, records, DNSSEC, DoH/DoT, passive history
    tls/         # cert parsing, cipher/protocol probes
    parse/       # URL, HTML, JSON, XML, pcap/protocol helpers
    store/       # cache, artifact storage, evidence chain
  recon/
    domain/ ip/ asn/ url/ email/ username/ whois/
  osint/
    person/ social/ breach/ geospatial/ media/
  web/
    crawl/ fuzz/ headers/ auth/ js/ vuln/
  net/
    scan/ proxy/ tunnel/ packet/
  cloud/
    aws/ azure/ gcp/ storage/ iac/
  defense/
    logs/ secrets/ sast/ forensics/
  intel/
    feeds/ ioc/ cve/ stix/
  tools/         # registry, CLI adapters, thin wrappers
  sandbox/
```

## Design principles

1. **CLI-first.** Every engine is callable as a pure function/service and exposed by a thin CLI.
2. **No fake orchestration.** No agents, TUI, bounty/report workflow, or LLM control plane.
3. **Native where it matters.** Core HTTP/DNS/TLS/parsing/normalization engines should be native
   Python or cleanly adapted from permissive code.
4. **Wrappers are explicit.** External binaries are isolated behind adapters, labeled as wrappers,
   and never presented as native implementations.
5. **Attribution and license hygiene.** Adapted code keeps provenance, license text, and tests.
6. **Small, tested increments.** Each extraction lands with characterization tests, module docs,
   and dependency declarations.
7. **No empty architecture.** Do not create packages/modules just to mirror a diagram.

## Migration path

1. Stabilize packaging/imports and fix broken pipeline.
2. Build P0 core engines: DNS, HTTP protocol, IOC typing, domain permutation, username enum,
   JS endpoint extraction, Wayback params, Python SAST.
3. Replace wrappers where feasible (subfinder/amass/sqlmap-style behavior) with native modules or
   clearly scoped adapters.
4. Add capability-specific docs and tests per module; raise coverage in touched domains.
5. Only then expand into P1 domains (pcap, cloud posture, secrets, mobile/AD connectors, binary
   tooling adapters).
