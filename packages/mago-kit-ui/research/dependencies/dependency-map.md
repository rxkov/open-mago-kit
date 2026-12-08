# Dependency Map

Baseline: `16e830c`, 2026-12-03.

## Declared dependencies (`pyproject.toml`)

| Kind | Package | Declared | Notes |
|---|---|---:|---|
| runtime | `aiohttp>=3.9` | yes | async HTTP; used by few modules currently |
| runtime | `requests>=2.31` | yes | sync HTTP; used across recon/web |
| runtime | `pyyaml>=6.0.3` | yes | YAML parsing |
| optional | `aiohttp-socks>=0.8` | yes (`socks`) | Tor/SOCKS for aiohttp |
| dev | `pytest`, `pytest-cov`, `pytest-asyncio`, `pytest-timeout`, `ruff`, `mypy` | yes | test/lint/type |
| dev (dependency-group) | `pytest-timeout`, `types-pyyaml` | yes | duplicates/extends dev group |

## Observed third-party imports in `src/`

Excludes stdlib and first-party top-level packages (`core`, `recon`, `osint`, `web`, `net`,
`cloud`, `defense`, `intel`, `tools`, `sandbox`).

| Import | Files | Declared | Guarded | Evidence / risk |
|---|---:|---:|---|---|
| `requests` | 5 | yes | mixed | core HTTP paths |
| `dns` (`dnspython`) | 3 | **no** | **no** (top-level) | `recon/email_services.py:7`, `recon/dns/dns_deep_core.py:10`, `recon/recon_core.py:9`; clean install will fail on import |
| `aiohttp` | 2 | yes | mixed | CPF services |
| `aiohttp_socks` | 2 | extra only | likely optional path | should be lazy/extra-gated |
| `shodan` | 1 | **no** | **no** (top-level observed) | `net/shodan_logic.py:13`; optional API integration should be lazy |
| `yaml` | 1 | yes | — | `web/oidc_trust_mapper_core.py` |
| `imagehash` | 1 | **no** | yes (try/import in function) | `web/phash_compare.py` optional image comparison |
| `PIL`/Pillow | 1 | **no** | yes | `web/phash_compare.py` |
| `playwright` | 1 | **no** | yes | `osint/screenshot_capture_core.py`; browser dependency is heavy |
| `boto3` | 1 | **no** | yes (fallback `None`) | `cloud/cloud_recon_logic.py` |
| `botocore` | 1 | **no** | likely guarded | cloud recon |
| `azure` | 1 | **no** | likely guarded | cloud recon |
| `google` | 1 | **no** | likely guarded | cloud recon |
| `whois` (`python-whois`) | 1 | **no** | yes (function-local) | `recon/whois_core.py:34` |
| `spy_discovery` | 1 | **n/a (stale)** | **no** | `web/fuzzing/web_recon_pipeline.py:24`; module does not exist |
| `spy_runner` | 1 | **n/a (stale)** | **no** | `web/fuzzing/web_recon_pipeline.py:25`; module does not exist |

## Subprocess / external binary dependencies

19 modules invoke `subprocess.run`. These are wrappers/adapters, not native engines.

| Area | Modules (examples) | External dependency | Classification |
|---|---|---|---|
| HTTP/OPSEC | `core/http_client.py`, `tools/_lib.py` | `curl` | WRAPPER fallback |
| DNS/recon | `recon/dns/dns_core.py`, `recon/enum/subdomain_*`, `recon/bgp/bgp_baseline.py`, `recon/temporal_osint.py` | system DNS tools / amass / curl | WRAPPER/PARTIAL |
| WHOIS | `recon/whois_core.py` | `whois` CLI | WRAPPER fallback |
| Web/supply chain | `web/exif_deep.py`, `web/_core.py`, `web/typosquat/*`, `web/subdomain_takeover.py` | exiftool/npm/pip/dig? (verify per module) | WRAPPER/PARTIAL |
| OSINT | `osint/email/gravatar_deep.py`, `osint/overpass_cameras.py` | curl/system tools | WRAPPER/PARTIAL |
| Defense | `defense/anti_forensics.py`, `defense/commit_leak_scanner*`, `defense/log_analyzer_logic.py` | git/system commands | NATIVE+subprocess |
| Intel | `intel/feeds/vulners_search.py` | curl/api tooling | WRAPPER/PARTIAL |

Action: inventory each subprocess call, record binary name, add `--check`/availability probe,
and replace with native Python where feasible.

## Packaging gaps

- No `[project.scripts]` console entry points.
- `uv.lock` is stale (not validated in this pass).
- No README / install docs.
- CI installs `.[dev]` only; undeclared optional deps are invisible to CI.
- Python requirement says `>=3.11`; local runtime is 3.14.3; some deps may need version gates.

## Candidate dependency policy

### Principles

- **Core runtime stays small.** No heavy SDK/browser/binary dependencies in the default install.
- **Optional by domain.** Use extras: `[dns]`, `[http]`, `[browser]`, `[cloud]`, `[image]`,
  `[osint]`, `[dev]`.
- **Lazy imports.** Import optional packages inside functions/methods with clear error messages.
- **Pin minimums, test matrix.** Add lower-bound tests in CI for critical libs; refresh lockfile.
- **No ambient deps.** Everything imported by default modules must be declared.

### Proposed extras (draft)

| Extra | Packages | Enables |
|---|---|---|
| `dns` | `dnspython>=2.6` | DNS deep, passive DNS, resolver core |
| `http` | `httpx>=0.27`, `h11>=0.14` (or vendor/adapt) | native HTTP engine evolution |
| `browser` | `playwright>=1.40` | screenshot capture |
| `image` | `Pillow>=10`, `imagehash>=4.3` | pHash/EXIF/image comparison |
| `cloud` | `boto3`, `azure-*`, `google-cloud-*` (scoped) | cloud recon providers |
| `intel` | `shodan>=1.31` | Shodan API client |
| `whois` | `python-whois` or native RDAP | WHOIS enrichment |
| `dev` | pytest/ruff/mypy/cov | existing |

## Inspected source dependency notes

| Source | Declared deps | License | Relevance to mago-kit |
|---|---|---|---|
| bandit | PyYAML, stevedore, rich, colorama | Apache-2.0 | AST SAST engine; can borrow plugin/test model without stevedore initially |
| h11 | none (stdlib) | MIT | ideal for native HTTP/1.1 protocol core |
| dnspython | optional crypto/quic/idna extras | ISC | strong DNS engine candidate; already partially used undeclared |
| pyWhat | click, rich | MIT | regex/identifier core reusable; avoid click/rich runtime coupling in core |
| ParamSpider | requests-like behavior / minimal | MIT | simple Wayback miner; easy native reimplementation |
| LinkFinder | jsbeautifier | MIT | regex extraction reusable; jsbeautifier optional |
| sherlock | requests, requests-futures, PySocks, pandas/openpyxl etc. | MIT | core probe logic reusable; drop heavy report/export deps |
| dnstwist | dnspython, geoip2, ppdeep, py-tlsh, tld, idna | Apache-2.0 | permutation algorithms reusable; keep heavy enrichments optional |
| androguard | apkparser-ag, dexparser-ag, axml, rich | Apache-2.0 | Python API is thin wrapper over Rust packages; treat as external/library boundary |

## Immediate dependency actions

1. Fix `web_recon_pipeline.py` stale imports (`spy_discovery`, `spy_runner`).
2. Add `dnspython` to an extra (or core, if DNS is core) and lazy-import where appropriate.
3. Move `shodan`, `whois`, `imagehash`, `Pillow`, `playwright`, cloud SDKs behind extras.
4. Add import-smoke tests for declared extras.
5. Regenerate `uv.lock` and validate `pip install -e .` / `python -m build`.
6. Document binary prerequisites for wrapper modules.
