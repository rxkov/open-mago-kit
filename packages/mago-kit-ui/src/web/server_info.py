"""Server/banner/tech disclosure audit (WhatWeb/shcheck-inspired, native)."""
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

def audit_server_info(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(('http://','https://')) else 'https://' + target
    r = fetch(url, timeout=10)
    h = {str(k).lower():str(v) for k,v in (getattr(r,'headers',{}) or {}).items()}
    findings=[]
    for k in ['server','x-powered-by','x-aspnet-version','x-generator']:
        if k in h:
            findings.append({'severity':'low','title':f'Header disclosure: {k}','detail':h[k],'header':k})
    cookies = str(h.get('set-cookie',''))
    for tech in ['PHPSESSID','JSESSIONID','ASP.NET_SessionId']:
        if tech.lower() in cookies.lower():
            findings.append({'severity':'info','title':'Technology hint in cookie','detail':tech})
    return {'target':url,'status':int(getattr(r,'status_code',0) or 0),'headers':{k:h[k] for k in ['server','x-powered-by','x-aspnet-version','x-generator'] if k in h},'findings':findings}


def audit_server_info_many(targets:list[str],*,fetch:FetchFn|None=None,rate:float=0.0,checkpoint_id:str|None=None,store:StateStore|None=None,async_mode:bool=False,concurrency:int=4)->dict[str,Any]:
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
        state=store.get(checkpoint_id,'server_info',default={})
        if isinstance(state,dict) and state.get('targets')==norm_targets:
            results=list(state.get('results') or [])
            seen={str(x.get('target')) for x in results if isinstance(x,dict)}
            resumed=bool(results)
        store.start_run(checkpoint_id,target=','.join(norm_targets[:3]),tool='server_info',meta={'total':len(norm_targets)})

    def persist()->None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id,'server_info',{'targets':norm_targets,'results':results,'total':len(norm_targets)})

    def one(target:str)->dict[str,Any]:
        if limiter is not None:
            limiter.wait()
        try:
            return audit_server_info(target, fetch=fetch)
        except Exception as e:
            return {'target':target,'status':0,'error':str(e)[:200],'headers':{},'findings':[]}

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


class ServerInfo(ToolBase):
    def meta(self)->ToolMeta:
        return ToolMeta(name='server_info', description='Audit server/banner/technology disclosure headers', input_types=['url','domain'], category='web', mode='passive', credit_cost=5)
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
            res=audit_server_info_many(targets,rate=rate,checkpoint_id=checkpoint_id,store=store,async_mode=async_mode,concurrency=concurrency)
            findings=[{**f,'target':row.get('target')} for row in res['results'] for f in (row.get('findings') or [])]
            score=max(0,100-len(findings)*5)
            return ToolResult(score=score, flags=['server_info'], data=res, report={'findings':findings[:200]})
        res=audit_server_info(target)
        return ToolResult(score=max(0,100-len(res['findings'])*10), flags=['server_info'], data=res, report={'findings':res['findings']})

if __name__=='__main__':  # pragma: no cover
    ServerInfo().main()
