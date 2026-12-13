---
name: loop
description: Ralph pentest loop workflow — fresh-context queue-driven recon/OSINT/surface with deterministic scope gates, evidence-first reporting, and auto-fed backlog. Use for authorized engagements only.
---

# loop — governed ralph workflow (recon/osint/pentest)

## State (only sources of truth)
- `scope.md` (engagement gate) in `packages/mago-kit-ui/.opencode/runs/<slug>/scope.md`
- `queue.md` (task backlog + status)
- `report.md` / findings artifacts (`*.jsonl`, screenshots/logs)
- git commits (optional) per completed task

Never rely on chat memory. Each iteration reads state from files.

## Hard gates (deterministic, no model discretion)
- **Scope:** target must match scope hosts/CIDRs/URLs. No match => `DENY` (log, mark blocked, next task).
- **Mode:** default `passive`. Active/intrusive validation runs ONLY if `scope.md` has `active_authorized: true` and allowed tool class. Missing => `ESCALATE` (blocked), do not ask in chat.
- **Destructive/exploit:** never auto-run. Mark `ESCALATE` with exact command/evidence needed.
- **Evidence:** no artifact/command/output => no finding.

## Iteration contract
1. Read `scope.md`, `queue.md`, last report/artifacts.
2. Pick first `[ ]` task (highest impact/critical-high chain first). One task only.
3. Execute by phase:
   - `recon/surface/osint` (passive): run mago-kit modules, save `*-<tool>.jsonl`.
   - `hypothesis`: derive chains from evidence; no target contact.
   - `validate` (active): only when scope authorizes; bounded rate; stop on 429/5xx/WAF.
   - `report`: confirm/dedupe/CVSS/MITRE/CWE/impact.
4. Append evidence to report; mark task `[x]` or `[!]` (reason).
5. Feed queue: add 1-3 new actionable `[ ]` tasks from evidence (no dupes). Prefer critical/high impact chains. If none, add one deeper revalidation task.
6. Exit. Next iteration starts fresh.

## Queue format
```
- [ ] id:<slug> phase:<recon|surface|osint|hypothesis|validate|report> risk:<passive|active> target:<t> goal:<g>
```
Mark done/blocked:
```
- [x] id:<slug> ... (YYYY-MM-DD, artifact:<path>, note)
- [!] id:<slug> ... (blocked:<reason>)
```

## Non-interactive rule
Do not ask for permission. Decide by gate: ALLOW / DENY / ESCALATE. Record ESCALATE in queue+report and continue with next passive task.
