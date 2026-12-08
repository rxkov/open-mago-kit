"""
ip_osint_logic — Full IP OSINT reconnaissance (logic).
"""

import ipaddress
import socket
from collections.abc import Callable
from typing import Any
from urllib.parse import quote

from core.http.client import fetch_json, fetch_text
from core.process import run_cmd

Source = Callable[[str], Any]


def _rdns(ip: str) -> str:
    out = run_cmd(["dig", "-x", ip, "+short", "+time=2"], timeout=6)
    return out.splitlines()[0].strip() if out else ""


def _asn(ip: str) -> str:
    return fetch_text(f"https://api.hackertarget.com/aslookup/?q={quote(ip, safe='')}")


SOURCES: dict[str, Source] = {
    "rdns": _rdns,
    "asn": _asn,
    "geo": lambda ip: fetch_json(
        f"http://ip-api.com/json/{quote(ip, safe='')}?fields=query,status,country,countryCode,regionName,city,zip,lat,lon,timezone,isp,org,as,reverse,mobile,proxy,hosting"
    ),
    "shodan": lambda ip: fetch_json(f"https://internetdb.shodan.io/{quote(ip, safe='')}"),
    "greynoise": lambda ip: fetch_json(f"https://api.greynoise.io/v3/community/{quote(ip, safe='')}"),
    "otx_gen": lambda ip: fetch_json(
        f"https://otx.alienvault.com/api/v1/indicators/IPv4/{quote(ip, safe='')}/general"
    ),
    "otx_pdns": lambda ip: fetch_json(
        f"https://otx.alienvault.com/api/v1/indicators/IPv4/{quote(ip, safe='')}/passive_dns"
    ),
    "threatfox": lambda ip: fetch_json(
        "https://threatfox-api.abuse.ch/api/v1/",
        method="POST",
        data={"query": "search_ioc", "search_term": ip},
    ),
    "urlhaus": lambda ip: fetch_json(
        "https://urlhaus-api.abuse.ch/v1/host/",
        method="POST",
        data={"host": ip},
        form=True,
    ),
    "ripe_net": lambda ip: fetch_json(
        f"https://stat.ripe.net/data/network-info/data.json?resource={quote(ip, safe='')}"
    ),
    "rdap": lambda ip: fetch_json(f"https://rdap.registro.br/ip/{quote(ip, safe='')}"),
}


def resolve_ip(target: str) -> str:
    """Resolve a target to a validated IP address string.

    Returns the canonical IP when the input is an IP literal, resolves hostnames
    via DNS, and returns ``""`` for anything that cannot be safely resolved.
    """
    candidate = target.strip()
    try:
        return str(ipaddress.ip_address(candidate))
    except ValueError:
        pass
    try:
        resolved = socket.gethostbyname(candidate)
        return str(ipaddress.ip_address(resolved))
    except (OSError, ValueError):
        return ""


def section(title: str) -> None:
    print(f"\n{'=' * 60}\n  {title}\n{'=' * 60}")
