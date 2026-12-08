"""
Core logic for DNS deep enumeration — querying records, DNSSEC, DMARC/SPF.
Security assessment and findings in dns_deep_security.py
"""

import contextlib
from concurrent.futures import ThreadPoolExecutor
from concurrent.futures import TimeoutError as FuturesTimeout

from core.dns import resolve as dns_resolve

RECORD_TYPES = ["A", "AAAA", "MX", "TXT", "NS", "CAA", "SOA", "CNAME", "SRV"]
QUERY_TIMEOUT = 8
GLOBAL_TIMEOUT = 30


def query_record(domain, rtype):
    result = dns_resolve(domain, rtype, timeout=QUERY_TIMEOUT)
    if result.error or not result.records:
        return []
    return result.records


def _format_rdata(rdata, rtype, ttl):
    formatters = {
        "MX": lambda r: {"preference": r.preference, "exchange": str(r.exchange), "ttl": ttl},
        "SOA": lambda r: {"mname": str(r.mname), "rname": str(r.rname), "serial": r.serial, "refresh": r.refresh, "ttl": ttl},
        "SRV": lambda r: {"priority": r.priority, "weight": r.weight, "port": r.port, "target": str(r.target), "ttl": ttl},
    }
    return formatters.get(rtype, lambda r: {"value": str(r), "ttl": ttl})(rdata)


def check_dnssec(domain):
    result = dns_resolve(domain, "DNSKEY", timeout=QUERY_TIMEOUT)
    return bool(result.records) and not result.error


def extract_dmarc(domain):
    result = dns_resolve(f"_dmarc.{domain}", "TXT", timeout=QUERY_TIMEOUT)
    for rec in result.records:
        val = str(rec.get("value", "")).strip('"')
        if val.startswith("v=DMARC1"):
            return val
    return ""


def extract_spf(txt_records):
    return next(
        (r.get("value", "").strip('"') for r in txt_records if r.get("value", "").startswith('"v=spf1') or r.get("value", "").startswith("v=spf1")),
        "",
    )


def fetch_all(domain):
    records = {rt.lower(): [] for rt in RECORD_TYPES}
    dnssec = False
    dmarc = ""
    with ThreadPoolExecutor(max_workers=len(RECORD_TYPES) + 2) as pool:
        type_futures = {pool.submit(query_record, domain, rt): rt.lower() for rt in RECORD_TYPES}
        dnssec_future = pool.submit(check_dnssec, domain)
        dmarc_future = pool.submit(extract_dmarc, domain)
        all_futures = [*list(type_futures.keys()), dnssec_future, dmarc_future]
        try:
            for _fut in FuturesTimeout.__class__.__mro__:
                pass
        except Exception:
            pass
        from concurrent.futures import as_completed

        try:
            for fut in as_completed(all_futures, timeout=GLOBAL_TIMEOUT):
                if fut in type_futures:
                    records[type_futures[fut]] = fut.result()
        except FuturesTimeout:
            pass
        with contextlib.suppress(Exception):
            dnssec = dnssec_future.result(timeout=1)
        with contextlib.suppress(Exception):
            dmarc = dmarc_future.result(timeout=1)
    return records, dnssec, dmarc
