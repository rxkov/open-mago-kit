"""
Module: packages/mago-kit-ui/tests/unit/test_scorecard_lite.py

Repository documentation for the Open MAGO Kit codebase.
"""

from supplychain.scorecard_lite import check_repo


def test_scorecard_lite_checks(tmp_path):
    (tmp_path / 'README.md').write_text('# hi')
    (tmp_path / 'LICENSE').write_text('MIT')
    (tmp_path / '.github' / 'workflows').mkdir(parents=True)
    (tmp_path / '.github' / 'workflows' / 'ci.yml').write_text('name: ci\njobs:\n  t:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@b4ffde65f46336ab88eb53be808477a3936bae11\n')
    res = check_repo(tmp_path)
    checks = {c['check']: c['ok'] for c in res['checks']}
    assert checks['readme'] is True
    assert checks['license'] is True
    assert checks['ci_workflows'] is True
