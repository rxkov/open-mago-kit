"""Common port-to-service name mapping (Nmap services-db inspired subset, native)."""
from __future__ import annotations

from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

COMMON_SERVICES: dict[int, str] = {
    20: "ftp-data", 21: "ftp", 22: "ssh", 23: "telnet", 25: "smtp", 53: "dns", 67: "dhcp", 68: "dhcp",
    69: "tftp", 80: "http", 88: "kerberos", 110: "pop3", 111: "rpcbind", 123: "ntp", 135: "msrpc",
    137: "netbios-ns", 138: "netbios-dgm", 139: "netbios-ssn", 143: "imap", 161: "snmp", 389: "ldap",
    443: "https", 445: "smb", 465: "smtps", 500: "isakmp", 514: "syslog", 587: "submission", 636: "ldaps",
    993: "imaps", 995: "pop3s", 1433: "mssql", 1521: "oracle", 2049: "nfs", 2375: "docker", 2376: "docker-tls",
    3306: "mysql", 3389: "rdp", 5432: "postgresql", 5672: "amqp", 5900: "vnc", 6379: "redis", 6443: "kubernetes",
    8080: "http-alt", 8443: "https-alt", 9000: "sonarqube", 9200: "elasticsearch", 27017: "mongodb",
}


def lookup_service(port: int, proto: str = "tcp") -> dict[str, Any]:
    name = COMMON_SERVICES.get(int(port))
    return {"port": int(port), "proto": proto, "service": name, "known": name is not None}


class ServiceNames(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="service_names", description="Lookup common port service names (Nmap services subset)", input_types=["port", "int"], category="network", mode="passive", credit_cost=1)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        port = int(target.strip())
        res = lookup_service(port)
        return ToolResult(score=0, flags=["service_names"], data=res, report={"findings": [res]})


if __name__ == "__main__":  # pragma: no cover
    ServiceNames().main()
