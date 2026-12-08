"""anti_forensics — Anti-forensics assessment toolkit.

Detects log tampering, timestomping, memfd_create execution,
tmpfs artifacts, and SUID in temp directories.
"""
from __future__ import annotations

import os
import stat
from datetime import UTC, datetime
from pathlib import Path

from core.config import log_paths
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.process import ProcessError, run_process

LOG_PATHS = log_paths()


def _check_log_gaps(paths: list[str]) -> list[dict]:
    findings = []
    for p in paths:
        path = Path(p)
        if not path.exists():
            continue
        try:
            size = path.stat().st_size
            if size == 0:
                findings.append({"path": str(path), "issue": "empty_file"})
                continue
            with open(path, "rb") as f:
                head = f.read(100)
                f.seek(max(0, size - 200))
                tail = f.read(200)
            findings.append({"path": str(path), "size": size, "has_content": len(tail.strip()) > 0, "suspicious_truncation": b"\x00" * 50 in head})
        except (PermissionError, OSError) as e:
            findings.append({"path": str(p), "error": str(e)})
    return findings


def _check_timestomping(paths: list[str]) -> list[dict]:
    findings = []
    now = datetime.now(UTC)
    for p in paths:
        path = Path(p)
        if not path.exists():
            continue
        try:
            st = path.stat()
            atime = datetime.fromtimestamp(st.st_atime, tz=UTC)
            mtime = datetime.fromtimestamp(st.st_mtime, tz=UTC)
            ctime = datetime.fromtimestamp(st.st_ctime, tz=UTC)
            anomalies = [k for k, v in [("mtime_future", mtime > now), ("atime_future", atime > now), ("ctime_future", ctime > now), ("epoch_identical", mtime == atime == ctime and mtime.year < 2000)] if v]
            if anomalies:
                findings.append({"path": str(path), "anomalies": anomalies, "mtime": mtime.isoformat(), "atime": atime.isoformat()})
        except (PermissionError, OSError):
            pass
    return findings


def _check_memfd() -> list[dict]:
    findings = []
    try:
        for fd in Path("/proc/self/fd").iterdir():
            try:
                link = os.readlink(str(fd))
                if "memfd:" in link:
                    findings.append({"fd": fd.name, "link": link, "type": "memfd_create"})
            except (OSError, FileNotFoundError):
                pass
    except (PermissionError, FileNotFoundError):
        pass
    try:
        for p in list(Path("/proc").iterdir())[:200]:
            if not p.name.isdigit():
                continue
            try:
                for line in (p / "maps").read_text().splitlines():
                    if "memfd:" in line:
                        findings.append({"pid": p.name, "mapping": line.strip(), "type": "memfd"})
            except (PermissionError, FileNotFoundError, OSError):
                pass
    except (PermissionError, FileNotFoundError):
        pass
    return findings


def _check_tmpfs() -> list[dict]:
    findings = []
    try:
        result = run_process(["mount"], timeout=5)
    except ProcessError:
        findings.append({"error": "mount_check failed"})
        return findings
    for line in result.stdout.splitlines():
        if "tmpfs" in line and "noexec" not in line:
            findings.append({"mount": line.strip(), "issue": "tmpfs_noexec_disabled"})
    return findings


def _check_suid_artifacts() -> list[dict]:
    findings = []
    tmp_dirs = os.environ.get("MAGO_TMP_SCAN_DIRS", "/tmp,/dev/shm,/var/tmp,/run/shm").split(",")
    for d in [x.strip() for x in tmp_dirs if x.strip()]:
        p = Path(d)
        if not p.exists():
            continue
        try:
            for f in list(p.iterdir())[:50]:
                try:
                    if f.stat().st_mode & stat.S_ISUID:
                        findings.append({"path": str(f), "type": "suid_in_tmp"})
                except OSError:
                    pass
        except PermissionError:
            pass
    return findings


class AntiForensicsScanner(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="anti_forensics",
            description="Detect anti-forensic artifacts: log tampering, timestomping, memfd, tmpfs, SUID",
            input_types=["domain", "ip"],
            category="defense",
            mode="active",
            credit_cost=30,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        default_scan = os.environ.get("MAGO_SCAN_PATHS", "/,/var/log").split(",")
        scan_paths = [str(Path(f)) for f in flags if Path(f).exists()] or [s.strip() for s in default_scan if s.strip()]
        findings = {
            "log_gaps": _check_log_gaps(scan_paths + LOG_PATHS),
            "timestomping": _check_timestomping(scan_paths),
            "memfd_artifacts": _check_memfd(),
            "tmpfs_mounts": _check_tmpfs(),
            "suid_artifacts": _check_suid_artifacts(),
        }
        score = min(
            len(findings["log_gaps"]) * 10 + len(findings["timestomping"]) * 10 +
            len(findings["memfd_artifacts"]) * 15 + len(findings["tmpfs_mounts"]) * 5 +
            len(findings["suid_artifacts"]) * 5, 100,
        )
        return ToolResult(score=score, data=findings)


if __name__ == "__main__":  # pragma: no cover
    AntiForensicsScanner().main()  # pragma: no cover
