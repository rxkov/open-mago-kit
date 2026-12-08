# mago-kit research

Research and engineering analysis for mago-kit: a Python CLI security toolkit.

> **Scope:** authorized security research, defensive engineering, and interoperability work only.
> Nothing in this directory grants rights to third-party code. See
> [licenses/license-matrix.md](licenses/license-matrix.md) before adapting anything.

## Status

- **Baseline commit:** `16e830c` (`refactor(toolkit): package layout, tool logging, tests and lint cleanup`)
- **Research date:** 2026-12-03
- **Current stage:** audit + repository discovery + first source-inspection batch
- **Runtime baseline:** Python 3.11+ (CI uses 3.11; local runtime is 3.14.3)
- **Tests at baseline:** 76 passing; coverage 28% branch (1,848 statements, 1,300 uncovered)
- **Package state:** no README, no console entry points, license declared `Proprietary`

This is a living research workspace. It is not a claim that every catalogued project has
been fully audited.

## What was done

1. **Current-code audit.** Parsed all 155 Python modules with `ast`, grouped them by domain,
   counted classes/functions, scanned imports, and mapped subprocess use.
2. **Repository verification.** Submitted 144 seed URLs (including
   [github/spec-kit](https://github.com/github/spec-kit)) to the GitHub REST API.
   134 verified directly, 4 were corrected to canonical repositories, 2 were duplicates of
   already-verified projects, and 4 remain unresolved.
3. **Discovery.** Ran 20 GitHub topic searches (`stars:5..2000`, Python) and de-duplicated
   against the seeds. This added 168 discovery-level candidates.
4. **License capture.** Recorded GitHub license classification for every verified repository,
   then checked the actual `LICENSE` files for the nine source-inspected projects.
5. **Source inspection.** Shallow-cloned and inspected nine permissively licensed, high-value
   projects at pinned commits; extracted real paths, classes, functions, algorithms, and
   dependencies.

## Headline numbers

| Metric | Value |
|---|---:|
| Current Python modules | 155 |
| Current lines of Python | 14,751 |
| Current unit test files | 14 |
| Seed URLs submitted | 144 |
| Seed URLs verified | 138 (134 original + 4 corrected) |
| Unique verified seed repositories | 137 |
| Discovered repositories | 168 |
| **Total unique verified repositories** | **305** |
| Source-inspected repositories | 9 |
| Archived repositories in catalog | 5 |
| Stale > 2 years (last push) | 64 |
| Python repositories in catalog | 267 |
| MIT-licensed repositories in catalog | 87 |
| GPL/AGPL/LGPL repositories in catalog | 98 |
| `NOASSERTION` or no license | 63 |

## Documents

| Document | Purpose |
|---|---|
| [architecture.md](architecture.md) | Current architecture, execution model, defects, and proposed target layout |
| [capability-matrix.md](capability-matrix.md) | Implemented vs missing capabilities, with verified candidate sources |
| [repositories/catalog.md](repositories/catalog.md) | All 305 API-verified repositories, licenses, status, and failed-seed resolutions |
| [source-analysis/implementations.md](source-analysis/implementations.md) | Deep notes on nine inspected codebases at pinned commits |
| [licenses/license-matrix.md](licenses/license-matrix.md) | License compatibility policy and per-repository obligations |
| [dependencies/dependency-map.md](dependencies/dependency-map.md) | Declared vs actual imports, undeclared dependencies, and candidate dependency policy |
| [extraction-backlog.md](extraction-backlog.md) | Prioritized, testable extraction work with target paths and acceptance criteria |

## Method and evidence rules

- **No invented repositories.** Every URL in the catalog was checked through the GitHub API.
  Failed URLs are listed with their real search candidates.
- **No invented code details.** The implementation notes cite the inspected commit, file path,
  symbol, and line number where the evidence was read.
- **Classification is explicit.** Each candidate is `NATIVE`, `ADAPTABLE`, `REFERENCE`,
  `WRAPPER`, `LIBRARY`, or `DATASET`. A Python wrapper around an external binary is not counted
  as a native engine.
- **Licenses are checked twice.** GitHub's classification is used for the catalog; the actual
  license file is read before code is adapted. `NOASSERTION` is treated as unresolved, not as
  permission.
- **Discovery is not endorsement.** Stars, age, and popularity are recorded, not trusted.

## Reproduce

```bash
# Current-code inventory (no network)
python3 - <<'PY'
import ast, json
from pathlib import Path
rows = []
for p in sorted(Path("src").rglob("*.py")):
    if "__pycache__" in p.parts:
        continue
    tree = ast.parse(p.read_text(errors="replace"))
    rows.append({
        "path": str(p),
        "doc": (ast.get_docstring(tree) or "").splitlines()[:1],
        "classes": [n.name for n in tree.body if isinstance(n, ast.ClassDef)],
        "functions": [n.name for n in tree.body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))],
    })
print(len(rows))
PY

# Verify one repository
gh api repos/github/spec-kit --jq '{full_name,language,license:.license.spdx_id,archived,pushed_at,stargazers_count}'

# Re-run the catalog pipeline
# The generation scripts used for this pass are kept outside the repository because they
# contain a one-off seed list and API calls. Rebuild them from this document if needed.
```

## License and safety policy

- Prefer **MIT, BSD-2/3, Apache-2.0, ISC, MPL-2.0, CC0, Unlicense** for adaptation.
- Treat **GPL-2.0, GPL-3.0, AGPL-3.0, LGPL** as reference-only unless a deliberate,
  license-compatible integration boundary is designed and reviewed.
- Treat **no license** and **NOASSERTION** as “all rights reserved” until the actual terms are
  confirmed.
- Keep attribution and NOTICE files when adapting permissive code.
- Do not add runtime dependencies on archived, unmaintained, or unreviewed projects.
- Do not add agents, LLM orchestration, bounty/report workflows, or authorization gates.
- Do not copy exploit payloads, credentials, or target data into the repository.

## 2026-12-03 update

- CLI baseline and native web vuln/dir-discovery modules added (TDD): `mago` CLI, `web_vuln_scan`, `dir_discover`, README, console scripts.
- Verification: `pytest -q`, `ruff check .`, `python -m compileall src -q` passing locally.

## Next steps

The ordered work is in [extraction-backlog.md](extraction-backlog.md). The immediate P0 set is:

1. Fix the broken `spy_discovery` / `spy_runner` import in `web_recon_pipeline`.
2. Declare the actually-used dependencies and lazy-load optional ones.
3. Consolidate DNS on `dnspython` (ISC) behind a tested core interface.
4. Add a native HTTP/1.1 protocol engine based on `h11` (MIT).
5. Add IOC/type identification based on `pyWhat` (MIT).
6. Add domain permutations based on `dnstwist` (Apache-2.0).
7. Add username enumeration based on `sherlock` (MIT).
8. Add JS endpoint extraction based on `LinkFinder` (MIT).
9. Add Wayback parameter mining based on `ParamSpider` (MIT).
10. Add a Python AST SAST engine based on `bandit` (Apache-2.0).
