# License Matrix

> **Engineering policy, not legal advice.** Confirm licenses with counsel before distributing
> adapted third-party code, especially for copyleft, no-license, or `NOASSERTION` repositories.

## Policy

| Category | Licenses (observed) | Policy for mago-kit (Proprietary) |
|---|---|---|
| Permissive, easy to adapt | MIT, BSD-2-Clause, BSD-3-Clause, ISC, Apache-2.0, CC0-1.0, Unlicense | **ADAPTABLE** with attribution, license text preservation, and NOTICE handling where required |
| Weak/file-level copyleft | MPL-2.0, LGPL-2.1, LGPL-3.0 | **ADAPTABLE with boundary review**. Keep modified files under their license; prefer dynamic linking / isolated process boundary; get review before embedding |
| Strong copyleft | GPL-2.0, GPL-3.0, AGPL-3.0 | **REFERENCE ONLY** by default. Do not copy code into proprietary core. Use for algorithm study, test ideas, or isolated external-tool/process integration after explicit review |
| Unclear / no rights granted | NOASSERTION, None, custom/unknown | **REFERENCE ONLY until clarified**. Treat as all rights reserved. Inspect the actual repository license files before any reuse |
| Restrictive/share-alike content | CC-BY-SA-4.0 | **DATASET/REFERENCE ONLY** unless content license is compatible with intended use |

## Catalog distribution (305 unique verified repos)

Counts come from GitHub API metadata captured 2026-12-03.

| License | Count | Policy bucket |
|---|---:|---|
| MIT | 87 | Permissive |
| GPL-3.0 | 61 | Strong copyleft |
| NOASSERTION | 41 | Unclear — inspect |
| Apache-2.0 | 37 | Permissive (NOTICE/patent terms) |
| None | 22 | No license — reference only |
| AGPL-3.0 | 19 | Strong copyleft (network trigger) |
| GPL-2.0 | 14 | Strong copyleft |
| BSD-3-Clause | 8 | Permissive |
| BSD-2-Clause | 5 | Permissive |
| LGPL-2.1 | 2 | Weak copyleft |
| LGPL-3.0 | 2 | Weak copyleft |
| CC0-1.0 | 2 | Public-domain-like |
| Unlicense | 2 | Public-domain-like |
| CC-BY-SA-4.0 | 1 | Share-alike content |
| MPL-2.0 | 1 | File-level copyleft |
| WTFPL | 1 | Permissive-like, unusual |
| **Total** | **305** | |

**Permissive-easy:** 142 (MIT/BSD/Apache/CC0/Unlicense/WTFPL).  
**Copyleft:** 98 (GPL/AGPL/LGPL).  
**Unclear/no license:** 63 (NOASSERTION/None).  
**Other content/share-alike:** 2.

## Inspected source licenses (verified from LICENSE files)

| Repository | GitHub license | LICENSE file | Pinned commit | Adaptation decision |
|---|---|---|---|---|
| [PyCQA/bandit](https://github.com/PyCQA/bandit) | Apache-2.0 | Apache-2.0 | `cc4f8e8` (2026-11-30) | **ADAPTABLE** — keep copyright/NOTICE/Apache terms |
| [python-hyper/h11](https://github.com/python-hyper/h11) | MIT | MIT | `62c5068` (2025-04-24) | **ADAPTABLE** |
| [rthalley/dnspython](https://github.com/rthalley/dnspython) | NOASSERTION | ISC | `55c89ed` (2026-11-29) | **ADAPTABLE** as dependency/reference; verify GitHub metadata mismatch before copying code |
| [bee-san/pyWhat](https://github.com/bee-san/pyWhat) | MIT | MIT | `eeca660` (2026-11-05) | **ADAPTABLE** |
| [devanshbatham/ParamSpider](https://github.com/devanshbatham/ParamSpider) | MIT | MIT | `c44bdaa` (2026-03-07) | **ADAPTABLE** |
| [GerbenJavado/LinkFinder](https://github.com/GerbenJavado/LinkFinder) | MIT | MIT | `1debac5` (2024-04-13) | **ADAPTABLE** — stale repo; reimplement cleanly |
| [sherlock-project/sherlock](https://github.com/sherlock-project/sherlock) | MIT | MIT | `8d04b63` (2026-12-02) | **ADAPTABLE** — data/manifest and false-positive model need care |
| [elceef/dnstwist](https://github.com/elceef/dnstwist) | Apache-2.0 | Apache-2.0 | `3413953` (2025-04-15) | **ADAPTABLE** |
| [androguard/androguard](https://github.com/androguard/androguard) | Apache-2.0 | Apache-2.0 | `581f7a3` (2026-10-25) | **LIBRARY/WRAPPER with caution** — core parsing delegated to git+Rust packages (`apkparser-ag`, `dexparser-ag`, `axml`); verify their licenses before bundling |
| [github/spec-kit](https://github.com/github/spec-kit) | MIT | MIT (GitHub metadata) | catalog only | **REFERENCE/TOOLING** — do not import into runtime; prior decision removed `.specify/` |

## Obligations checklist

### MIT / ISC / BSD

- Preserve copyright notice and license text.
- Keep attribution in source headers or THIRD_PARTY_NOTICES.
- Record origin repo, commit, and files adapted.

### Apache-2.0

- Preserve LICENSE and NOTICE.
- Mark modified files.
- Include patent grant awareness in review.
- Keep attribution for substantial portions.

### MPL-2.0

- Modified MPL files remain MPL.
- New proprietary files can coexist if file boundaries are clean.
- Prefer separate files/process boundary; avoid copying MPL code into proprietary files.

### GPL / AGPL / LGPL

- No direct copy into proprietary core by default.
- AGPL has network-use obligations; especially risky for service components.
- If ever used, isolate by subprocess/container and document the boundary; get legal review.

## Special cases

- **`dnspython` GitHub NOASSERTION vs ISC LICENSE:** trust the inspected LICENSE file, but record
  the mismatch. Use as dependency; if copying code, include ISC notice.
- **`dugsong/pypcap` NOASSERTION:** not inspected; do not adapt until LICENSE is verified.
- **`kevoreilly/CAPEv2` NOASSERTION:** likely GPL-family in practice, but treat as unresolved
  until inspected. Do not copy.
- **`Neo23x0/yarGen` NOASSERTION:** unresolved; reference only.
- **Unlicensed repos (22):** no permission to copy, modify, or redistribute code. Reference ideas
  only; reimplement independently from public specifications, not from code.
- **Archived repos (5 in seed set):** `CrackMapExec`, `pe_tree`, `PowerSploit`, `DeathStar`,
  `urh`. Do not take as active dependencies; prefer maintained forks/successors.

## Review gate before extraction

Before adapting any source:

1. Confirm the repository URL and canonical name.
2. Read the license file in the exact commit being referenced.
3. Record commit hash, file paths, and attribution.
4. Classify as `ADAPTABLE`, `REFERENCE`, `LIBRARY`, `WRAPPER`, or `DATASET`.
5. Add characterization tests before porting behavior.
6. For copyleft, stop and escalate for legal/boundary review.
