"""
ip_osint — Full IP OSINT reconnaissance (CLI).
"""



from datetime import datetime

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.scoring import compute_threat_score
from recon.ip_osint_logic import SOURCES, resolve_ip


class IpOsintTool(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="ip_osint",
            description="Full IP intelligence: GeoIP, ASN, Shodan, threat feeds, OTX",
            input_types=["ip"],
            category="osint",
            estimated_duration=30,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        ip = resolve_ip(target)
        if not ip:
            return ToolResult(
                score=0,
                flags=["invalid_target"],
                data={"error": f"could not resolve {target!r} to an IP address"},
            )
        print(f"\n{'#' * 60}\n  OSINT PRO - {ip}\n  {datetime.now().strftime('%Y-%m-%d %H:%M:%S UTC')}\n{'#' * 60}")
        r = {name: fn(ip) for name, fn in SOURCES.items()}
        g = r["geo"]
        s = r["shodan"]
        gn = r["greynoise"]
        otx_g = r["otx_gen"]
        otx_dns = r["otx_pdns"]

        _section("1. IDENTIFICATION")
        ptr = r["rdns"]
        print(f"IP:          {target}")
        print(f"PTR:         {ptr or 'no PTR'}")
        print(f"ASN:         {g.get('as', r['asn'])}")
        print(f"ISP:         {g.get('isp', '')}")
        print(f"Org:         {g.get('org', '')}")
        print(f"Type:        {'Hosting/DC' if g.get('hosting') else 'Residential/ISP'}")
        print(f"Proxy/VPN:   {'Yes' if g.get('proxy') else 'No'}")

        _section("2. GEOLOCATION")
        lat, lon = g.get("lat"), g.get("lon")
        print(f"Country:     {g.get('country', '')} ({g.get('countryCode', '')})")
        print(f"Region:      {g.get('regionName', '')}")
        print(f"City:        {g.get('city', '')}")
        print(f"Coords:      {lat}, {lon}")

        _section("3. NETWORK / BGP")
        net = r["ripe_net"]
        rdap_d = r["rdap"]
        print(f"BGP Prefix:  {net.get('data', {}).get('prefix', '-')}")
        print(f"RDAP Handle: {rdap_d.get('handle', '-')}")

        _section("4. SHODAN InternetDB")
        ports = s.get("ports", [])
        vulns = s.get("vulns", [])
        print(f"Ports:       {ports or 'none indexed'}")
        print(f"Vulns:       {vulns or 'none'}")
        print(f"Tags:        {s.get('tags', []) or '-'}")

        _section("5. THREAT INTELLIGENCE")
        noise = gn.get("noise", False)
        pulses = otx_g.get("pulse_info", {}).get("count", 0)
        tf_count = len(r["threatfox"].get("data") or [])
        uh_count = len(r["urlhaus"].get("urls") or [])
        pdns = otx_dns.get("passive_dns", [])
        print(f"GreyNoise:   noise={'YES' if noise else 'no'}")
        print(f"OTX:         pulses={pulses}")
        print(f"ThreatFox:   {tf_count} IOCs")
        print(f"URLhaus:     {uh_count} malicious URLs")
        if pdns:
            print(f"Passive DNS: {len(pdns)} records")
            for rec in pdns[:5]:
                print(f"  {rec.get('hostname', '')} ({rec.get('record_type', '')})")

        _section("6. RISK SCORE")
        score, indicators = compute_threat_score(r)
        if ports and "shodan_ports" not in str(indicators):
            score = min(score + 5, 100)
        level = "CLEAN" if score == 0 else ("SUSPECT" if score < 40 else "MALICIOUS")
        print(f"Score:       {score}/100 - {level}")
        for ind in indicators:
            print(f"  {ind}")

        geo_data = (
            {
                "lat": lat,
                "lon": lon,
                "country": g.get("country", ""),
                "country_code": g.get("countryCode", ""),
                "city": g.get("city", ""),
            }
            if lat and lon
            else None
        )
        report: dict = {}
        if geo_data:
            report["geolocation"] = {
                "country": geo_data.get("country", ""),
                "country_code": geo_data.get("country_code", ""),
                "city": geo_data.get("city", ""),
                "region": g.get("regionName") or g.get("region") or None,
                "timezone": g.get("timezone") or None,
                "latitude": geo_data.get("lat"),
                "longitude": geo_data.get("lon"),
            }
        td: dict = {"ip": ip}
        if ptr:
            td["ptr"] = ptr
        if g.get("as"):
            td["asn"] = g.get("as", "")
        if g.get("isp"):
            td["isp"] = g.get("isp", "")
        if g.get("org"):
            td["organization"] = g.get("org", "")
        report["target_detail"] = td
        if ports:
            report["open_ports"] = {"ports": ports, "source": "internetdb"}
        report["findings"] = []
        return ToolResult(
            score=score,
            flags=indicators,
            geo=geo_data,
            data={
                "ptr": ptr,
                "ports": ports,
                "vulns": vulns,
                "isp": g.get("isp", ""),
                "org": g.get("org", ""),
                "asn": g.get("as", ""),
                "proxy": g.get("proxy", False),
                "hosting": g.get("hosting", False),
                "otx_pulses": pulses,
                "greynoise_noise": noise,
            },
            raw=r,
            report=report,
        )


def _section(title: str) -> None:
    print(f"\n{'=' * 60}\n  {title}\n{'=' * 60}")


if __name__ == "__main__":  # pragma: no cover
    IpOsintTool().main()  # pragma: no cover
