# Quickstart: MAGO-Kit P0 Foundation

## Prerequisites

- Python >=3.11
- Repo at `/Users/rx/lab/mago-kit`
- Virtualenv recommended

## Setup

```bash
cd /Users/rx/lab/mago-kit
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -e ".[dev]"
# optional extras as they are defined during P0-02:
# pip install -e ".[dev,dns,browser,image,cloud,intel,socks]"
```

## TDD Loop (mandatory)

For each task group:

```bash
# 1) RED - write failing test
pytest tests/unit/test_<area>.py -q

# 2) GREEN - implement minimal code
pytest tests/unit/test_<area>.py -q

# 3) REFACTOR - keep green
ruff check .
pytest tests/unit/test_<area>.py -q
```

## Verification

```bash
python -m compileall src
ruff check .
python -m pytest tests/unit -q
python -m pytest tests/unit --cov=src --cov-report=term-missing
```

## P0 Smoke Checks

```bash
# P0-01 pipeline import should not crash for removed spy_* modules
python -c "import web.fuzzing.web_recon_pipeline as m; print('ok')"

# P0-03 DNS core (after implementation)
pytest tests/unit/test_dns_core.py -q

# P0-05 IOC identifier
pytest tests/unit/test_ioc_identifier.py -q
```

## Artifact Workflow (SDD)

1. Read `specs/001-mago-kit-research-to-v1/spec.md` and `plan.md`.
2. Pick next task from `tasks.md`.
3. Mark task `IN_PROGRESS` only in your working notes/PR; keep task checkboxes updated in file.
4. Write failing test (Red), implement (Green), refactor.
5. Update `tasks.md`, `research/` notes, and module docs.
6. Run verification commands before claiming done.

## Safety Checklist

- [ ] No secrets/PII/target data added.
- [ ] No GPL/AGPL/LGPL code copied into core.
- [ ] Optional deps are lazy-imported with actionable errors.
- [ ] OPSEC defaults not bypassed.
- [ ] No empty dirs/modules added.
