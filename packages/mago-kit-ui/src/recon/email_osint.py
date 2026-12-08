#!/usr/bin/env python3
"""
Module: packages/mago-kit-ui/src/recon/email_osint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import UTC, datetime

from core.contracts import ToolBase, ToolMeta, ToolResult
from recon.email_patterns import calculate_score, check_disposable, infer_org_patterns
from recon.email_report import format_report
from recon.email_services import (
    domain_mx_lookup,
    emailrep_check,
    github_search,
    gravatar_check,
)


class EmailOsintTool(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="email_osint",
            description="Email OSINT: reputation, breach check, social footprint",
            input_types=["email"],
            category="osint",
            estimated_duration=30,
            mode="passive",
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        email = target.strip().lower()
        if "@" not in email or "." not in email.split("@")[-1]:
            print(f"[!] Email invalido: {email}")
            return ToolResult(score=0, data={"error": "invalid_email"})

        domain = email.split("@")[-1]
        save = "--save" in flags

        print(f"\n[*] Email OSINT — {email}")
        print(f"[*] Domain: {domain}")
        print("[*] Running concurrent checks...\n")

        results: dict = {"disposable": check_disposable(email)}
        disp = results["disposable"]
        kind = "disposable" if disp["is_disposable"] else "common webmail" if disp["is_common_provider"] else "organizational"
        print(f"[domain] {domain} -> {kind}")

        tasks: dict[str, callable] = {
            "emailrep": lambda: emailrep_check(email),
            "gravatar": lambda: gravatar_check(email),
            "github": lambda: github_search(email),
            "mx": lambda: domain_mx_lookup(domain),
        }

        with ThreadPoolExecutor(max_workers=4) as ex:
            futures = {ex.submit(fn): name for name, fn in tasks.items()}
            for fut in as_completed(futures):
                name = futures[fut]
                try:  # alchemy-exempt: future boundary
                    results[name] = fut.result()
                    self._print_source_result(name, results[name])
                except Exception as exc:
                    results[name] = {"error": str(exc)}
                    print(f"[{name}] error: {exc}")

        results["org_patterns"] = infer_org_patterns(email)
        score, found_flags = calculate_score(results)

        print(f"\nScore: {score}/100")
        if found_flags:
            print(f"Flags: {', '.join(found_flags)}")

        report = format_report(email, results, score, found_flags)
        print("\n" + report)

        if save:
            self._save_report(email, report)

        return ToolResult(
            score=score,
            flags=found_flags,
            data={
                "email": email,
                "domain": domain,
                "reputation": results.get("emailrep", {}).get("reputation", "unknown"),
                "data_breach": results.get("emailrep", {}).get("data_breach", False),
                "profiles": results.get("emailrep", {}).get("profiles", []),
                "gravatar_found": results.get("gravatar", {}).get("found", False),
                "github_commits": results.get("github", {}).get("total_commits", 0),
            },
        )

    def _print_source_result(self, name: str, data: dict) -> None:
        printers: dict[str, callable] = {
            "emailrep": self._print_emailrep,
            "gravatar": lambda d: print(f"[gravatar] {'Found: ' + d.get('display_name', '(no name)') if d.get('found') else 'Not found'}"),
            "github": lambda d: print(f"[github] commits={d.get('total_commits', 0)}  users={len(d.get('users', []))}"),
            "mx": self._print_mx,
        }
        printers.get(name, lambda d: None)(data)

    def _print_emailrep(self, er: dict) -> None:
        rep = er.get("reputation", "unknown")
        suspicious = "SUSPICIOUS" if er.get("suspicious") else "clean"
        print(f"[emailrep] reputation={rep.upper()}  {suspicious}  refs={er.get('references', 0)}")
        if er.get("data_breach"):
            print("[emailrep] Data breach detected")
        if er.get("malicious"):
            print("[emailrep] Malicious activity")
        if er.get("profiles"):
            print(f"[emailrep] profiles: {', '.join(er['profiles'])}")

    def _print_mx(self, mx: dict) -> None:
        if not mx.get("mx_records"):
            return
        print(f"[mx] {' -> '.join(mx['mx_records'][:2])}")
        for e in mx.get("mx_ips", []):
            print(f"[mx] {e['host']} -> {e['ip']}")

    def _save_report(self, email: str, report: str) -> None:
        safe = email.replace("@", "_at_").replace(".", "_")
        fname = f"email_osint_{safe}_{datetime.now(UTC).strftime('%Y%m%d_%H%M')}.md"
        with open(fname, "w", encoding="utf-8") as f:
            f.write(report)
        print(f"\n[+] Report saved: {fname}")

    def parse_args(self, argv: list[str] | None = None):
        """Override to support --save flag."""
        import argparse as ap

        m = self.meta()
        parser = ap.ArgumentParser(description=m.description)
        parser.add_argument("target", help="Email to investigate")
        parser.add_argument("--save", action="store_true", help="Save markdown report")
        args = parser.parse_args(argv)
        flags = ["--save"] if args.save else []
        return args.target, flags


if __name__ == "__main__":  # pragma: no cover
    EmailOsintTool().main()  # pragma: no cover
