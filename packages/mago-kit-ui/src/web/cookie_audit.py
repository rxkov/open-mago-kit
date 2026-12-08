"""Cookie security audit (native)."""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]

def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)

def audit_cookies(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(('http://','https://')) else 'https://' + target
    r = fetch(url, timeout=10)
    raw = []
    # requests stores cookies in jar; headers may have Set-Cookie
    headers = getattr(r,'headers',{}) or {}
    sc = headers.get('Set-Cookie') or headers.get('set-cookie')
    if sc:
        if isinstance(sc, list):
            raw.extend(sc)
        else:
            raw.append(str(sc))
    # try jar
    jar = getattr(r,'cookies',None)
    try:
        for c in jar or []:
            raw.append(str(getattr(c,'name',''))+'='+str(getattr(c,'value','')))
    except Exception:
        pass
    findings=[]
    cookies=[]
    for c in raw:
        cl = c.lower()
        name = c.split('=',1)[0].strip()
        info={'name':name,'secure':'secure' in cl,'httponly':'httponly' in cl,'samesite':'samesite' in cl}
        cookies.append(info)
        if not info['secure']:
            findings.append({'severity':'medium','title':'Cookie missing Secure','detail':name})
        if not info['httponly']:
            findings.append({'severity':'low','title':'Cookie missing HttpOnly','detail':name})
        if not info['samesite']:
            findings.append({'severity':'low','title':'Cookie missing SameSite','detail':name})
    return {'target':url,'cookies':cookies,'count':len(cookies),'findings':findings}


def audit_cookies_many(targets:list[str],*,fetch:FetchFn|None=None,rate:float=0.0,checkpoint_id:str|None=None,store:StateStore|None=None,async_mode:bool=False,concurrency:int=4)->dict[str,Any]:
    fetch = fetch or _default_fetch
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    norm_targets=[]
    for t in targets:
        t=t.strip()
        if not t:
            continue
        if not t.startswith(('http://','https://')):
            t='https://'+t
        norm_targets.append(t)
    results:list[dict[str,Any]]=[]
    seen:set[str]=set()
    resumed=False
    if checkpoint_id and store is not None:
        state=store.get(checkpoint_id,'cookie_audit',default={})
        if isinstance(state,dict) and state.get('targets')==norm_targets:
            results=list(state.get('results') or [])
            seen={str(x.get('target')) for x in results if isinstance(x,dict)}
            resumed=bool(results)
        store.start_run(checkpoint_id,target=','.join(norm_targets[:3]),tool='cookie_audit',meta={'total':len(norm_targets)})

    def persist()->None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id,'cookie_audit',{'targets':norm_targets,'results':results,'total':len(norm_targets)})

    def one(target:str)->dict[str,Any]:
        if limiter is not None:
            limiter.wait()
        try:
            return audit_cookies(target, fetch=fetch)
        except Exception as e:
            return {'target':target,'cookies':[],'count':0,'findings':[],'error':str(e)[:200]}

    pending=[t for t in norm_targets if t not in seen]
    persist()
    if async_mode and pending:
        async def worker(target:str):
            return await __import__('asyncio').to_thread(one,target)
        rows=run_async(gather_limited(pending,worker,limit=max(1,concurrency),return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            results.append(row)
            persist()
    else:
        for target in pending:
            results.append(one(target))
            persist()
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id,status='done')
        persist()
    return {'targets':norm_targets,'results':results,'count':len(results),'checkpoint_id':checkpoint_id,'resumed':resumed,'rate_limit':{'enabled':bool(limiter),'rate_per_second':rate},'mode':'async' if async_mode else 'sync'}


class CookieAudit(ToolBase):
    def meta(self)->ToolMeta:
        return ToolMeta(name='cookie_audit', description='Audit Set-Cookie flags (Secure/HttpOnly/SameSite)', input_types=['url','domain'], category='web', mode='passive', credit_cost=5)
    def execute(self, target:str, flags: list[str] | None = None)->ToolResult:
        flags=ToolBase.normalize_flags(flags)
        targets_flag=next((f.split('=',1)[1] for f in flags if f.startswith('--targets=')),None)
        rate=float(next((f.split('=',1)[1] for f in flags if f.startswith('--rate=')),'0') or 0)
        checkpoint_id=next((f.split('=',1)[1] for f in flags if f.startswith('--checkpoint=')),None)
        async_mode='--async' in flags
        concurrency=int(next((f.split('=',1)[1] for f in flags if f.startswith('--concurrency=')),'4') or 4)
        store=StateStore() if checkpoint_id else None
        if targets_flag:
            targets=[t for t in targets_flag.split(',') if t.strip()]
            res=audit_cookies_many(targets,rate=rate,checkpoint_id=checkpoint_id,store=store,async_mode=async_mode,concurrency=concurrency)
            findings=[{**f,'target':row.get('target')} for row in res['results'] for f in (row.get('findings') or [])]
            score=max(0,100-len(findings)*5)
            return ToolResult(score=score, flags=['cookie_audit'], data=res, report={'findings':findings[:200]})
        res=audit_cookies(target)
        return ToolResult(score=max(0,100-len(res['findings'])*10), flags=['cookie_audit'], data=res, report={'findings':res['findings']})

if __name__=='__main__':  # pragma: no cover
    CookieAudit().main()
