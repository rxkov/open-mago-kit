"""HTTP methods audit (native)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]
DEFAULT_METHODS = ['OPTIONS', 'HEAD', 'GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'TRACE']


def _default_fetch(url: str, method: str = 'OPTIONS', timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request(
        method, url, allow_redirects=False, raise_for_status=False
    )


def audit_http_methods(
    target: str,
    fetch: FetchFn | None = None,
    *,
    probe: bool = False,
    methods: list[str] | None = None,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 4,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(('http://', 'https://')) else 'https://' + target
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    findings: list[dict[str, Any]] = []
    results: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    # always do OPTIONS first (existing behavior)
    if limiter is not None:
        limiter.wait()
    r = fetch(url, method='OPTIONS', timeout=10)
    allow = str(getattr(r, 'headers', {}).get('Allow') or getattr(r, 'headers', {}).get('allow') or '')
    allow_methods = [m.strip().upper() for m in allow.split(',') if m.strip()]
    risky = [m for m in allow_methods if m in {'PUT', 'DELETE', 'TRACE', 'CONNECT'}]
    if 'TRACE' in allow_methods:
        findings.append({'severity': 'medium', 'title': 'TRACE enabled', 'detail': 'HTTP TRACE may enable XST in some environments'})
    if risky:
        findings.append({'severity': 'low', 'title': 'Potentially risky methods enabled', 'detail': ', '.join(risky)})

    if probe:
        probe_methods = [m.upper() for m in (methods or DEFAULT_METHODS)]
        if checkpoint_id and store is not None:
            state = store.get(checkpoint_id, 'http_methods', default={})
            if isinstance(state, dict) and state.get('target') == url:
                tested = set(state.get('tested', []))
                results = list(state.get('results', []))
                findings.extend([f for f in state.get('probe_findings', []) if f not in findings])
                resumed = bool(tested)
            store.start_run(checkpoint_id, target=url, tool='http_methods', meta={'methods': probe_methods})

        def persist() -> None:
            if checkpoint_id and store is not None:
                store.set(checkpoint_id, 'http_methods', {'target': url, 'tested': sorted(tested), 'results': results, 'probe_findings': [f for f in findings if f.get('source') == 'probe'], 'methods': probe_methods})

        def probe_one(method: str):
            if limiter is not None:
                limiter.wait()
            try:
                resp = fetch(url, method=method, timeout=10)
                status = int(getattr(resp, 'status_code', 0) or 0)
                return method, {'method': method, 'status': status, 'allowed_hint': status not in {405, 501, 400}}
            except Exception as e:
                return method, {'method': method, 'status': 0, 'error': str(e), 'allowed_hint': False}

        pending = [m for m in probe_methods if m not in tested]
        persist()
        if async_mode and pending:
            async def worker(method: str):
                return await __import__('asyncio').to_thread(probe_one, method)
            rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
            for row in rows:
                if isinstance(row, Exception):
                    continue
                method, item = row
                tested.add(method)
                results.append(item)
                persist()
        else:
            for method in pending:
                name, item = probe_one(method)
                tested.add(name)
                results.append(item)
                persist()

        for item in results:
            if item.get('method') in {'PUT', 'DELETE', 'TRACE', 'CONNECT'} and item.get('allowed_hint'):
                f = {'severity': 'medium' if item['method'] == 'TRACE' else 'low', 'title': f"{item['method']} method appears enabled", 'detail': f"{item['method']} returned status {item.get('status')}", 'source': 'probe'}
                if f not in findings:
                    findings.append(f)
        if checkpoint_id and store is not None:
            store.finish_run(checkpoint_id, status='done')
            persist()

    return {
        'target': url,
        'status': int(getattr(r, 'status_code', 0) or 0),
        'allow': allow,
        'methods': allow_methods,
        'risky': risky,
        'probe_results': results,
        'findings': findings,
        'checkpoint_id': checkpoint_id,
        'resumed': resumed,
        'rate_limit': {'enabled': bool(limiter), 'rate_per_second': rate},
        'mode': 'async' if async_mode else 'sync',
    }


class HTTPMethods(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name='http_methods', description='Audit allowed HTTP methods via OPTIONS (optional bounded method probing)', input_types=['url', 'domain'], category='web', mode='passive', credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        probe = '--probe' in flags
        rate = float(next((f.split('=', 1)[1] for f in flags if f.startswith('--rate=')), '0'))
        checkpoint_id = next((f.split('=', 1)[1] for f in flags if f.startswith('--checkpoint=')), None)
        async_mode = '--async' in flags
        concurrency = int(next((f.split('=', 1)[1] for f in flags if f.startswith('--concurrency=')), '4'))
        store = StateStore() if checkpoint_id else None
        res = audit_http_methods(target, probe=probe, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(score=max(0, 100 - len(res['findings']) * 20), flags=['http_methods'], data=res, report={'findings': res['findings']})


if __name__ == '__main__':  # pragma: no cover
    HTTPMethods().main()
