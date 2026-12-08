"""Email permutation generator (OSINT/theHarvester-inspired utility, native)."""
from __future__ import annotations

from core.contracts import ToolBase, ToolMeta, ToolResult


def permute_emails(first: str, last: str, domain: str) -> list[str]:
    f = "".join(ch for ch in first.lower().strip() if ch.isalnum())
    ln = "".join(ch for ch in last.lower().strip() if ch.isalnum())
    d = domain.lower().strip().lstrip("@")
    if not f or not ln or not d or "." not in d:
        return []
    fi, li = f[0], ln[0]
    patterns = [
        f"{f}.{ln}", f"{f}{ln}", f"{fi}{ln}", f"{fi}.{ln}",
        f"{f}{li}", f"{f}.{li}", f"{fi}{li}",
        f"{ln}.{f}", f"{ln}{f}", f"{ln}{fi}", f"{ln}.{fi}",
        f"{f}_{ln}", f"{fi}_{ln}", f"{f}-{ln}", f"{f}",
        f"{ln}",
    ]
    seen = set()
    out = []
    for p in patterns:
        email = f"{p}@{d}"
        if email not in seen:
            seen.add(email)
            out.append(email)
    return out


class EmailPermute(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="email_permute", description="Generate common email permutations from first/last/domain (OSINT)", input_types=["name", "domain"], category="recon", mode="passive", credit_cost=1)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        # target: "first last@domain" or use flags --first --last --domain
        flags = ToolBase.normalize_flags(flags)
        first = next((f.split("=", 1)[1] for f in flags if f.startswith("--first=")), "")
        last = next((f.split("=", 1)[1] for f in flags if f.startswith("--last=")), "")
        domain = next((f.split("=", 1)[1] for f in flags if f.startswith("--domain=")), "")
        if not (first and last and domain):
            # try parse "First Last@domain.com"
            t = target.strip()
            if "@" in t:
                name_part, domain = t.rsplit("@", 1)
                parts = name_part.replace(".", " ").replace("_", " ").split()
                if len(parts) >= 2:
                    first, last = parts[0], parts[-1]
        emails = permute_emails(first, last, domain)
        return ToolResult(score=min(len(emails), 100), flags=["email_permute"], data={"first": first, "last": last, "domain": domain, "emails": emails, "count": len(emails)}, report={"findings": emails})


if __name__ == "__main__":  # pragma: no cover
    EmailPermute().main()
