# Repository Catalog

Real, API-verified repository inventory for mago-kit. Metadata was captured from the GitHub REST API on **2026-12-03**; stars and last-push dates change over time. A `NOASSERTION` license means GitHub could not identify a license file — it is **not** a permissive license.

> Scope: authorized security research and defensive engineering only. This catalog does not grant rights to any third-party code. See [license-matrix.md](../licenses/license-matrix.md).

## Summary

- Seed URLs submitted: **148**
- Seed URLs verified: **138** (134 original + 4 corrected)
- Unique verified seed repositories: **137**
- Additional repositories discovered via GitHub topic search: **168**
- Total unique verified repositories: **305**
- Python repositories: **267**; other languages: **38**
- Archived repositories: **5**; stale >2 years: **65**
- License distribution (top): `MIT` 87, `GPL-3.0` 61, `NOASSERTION` 41, `Apache-2.0` 37, `none` 22, `AGPL-3.0` 19, `GPL-2.0` 14, `BSD-3-Clause` 8, `BSD-2-Clause` 5, `LGPL-2.1` 2
- Seed domain tags (auto): `web` 27, `other` 18, `intel` 17, `network` 17, `binary` 13, `osint` 7, `mobile` 7, `cloud` 7, `supply-chain` 6, `wireless` 6, `library` 4, `tooling` 3, `forensics` 3, `active-directory` 3

## Featured: spec-kit (requested by operator)

- **Repo:** [github/spec-kit](https://github.com/github/spec-kit)
- **Language / license:** Python / `MIT`
- **Stars / last push:** 153570 / 2026-12-02
- **Description:** 💫 Toolkit to help you get started with SDD or any other process!
- **Classification:** `REFERENCE` / `TOOLING` — spec-driven development methodology, not a security capability.
- **Decision:** keep out of runtime dependencies. It may inform spec templates and acceptance criteria, but the repository previously removed `.specify/`, so do not reintroduce agent orchestration or generated agent directories without an explicit operator decision.

## Verified seeds

Sorted by auto-tagged domain, then stars. `Corrected` rows were resolved from the failed URL to the canonical repository returned by GitHub search.

| Repository | Domain (auto) | Lang | License | Stars | Last push | Notes | Description |
|---|---|---|---|---:|---|---|---|
| [SpecterOps/BloodHound](https://github.com/SpecterOps/BloodHound) | active-directory | Go | `Apache-2.0` | 3632 | 2026-12-03 |  | Six Degrees of Domain Admin |
| [dirkjanm/BloodHound.py](https://github.com/dirkjanm/BloodHound.py) | active-directory | Python | `MIT` | 2480 | 2026-10-24 |  | A Python based ingestor for BloodHound |
| [byt3bl33d3r/DeathStar](https://github.com/byt3bl33d3r/DeathStar) | active-directory | Python | `GPL-3.0` | 1630 | 2024-01-23 | archived, stale >2y | Uses Empire's (https://github.com/BC-SECURITY/Empire) RESTful API to automate gaining Domain a… |
| [NationalSecurityAgency/ghidra](https://github.com/NationalSecurityAgency/ghidra) | binary | Java | `Apache-2.0` | 102009 | 2026-12-02 |  | Ghidra is a software reverse engineering (SRE) framework |
| [radareorg/radare2](https://github.com/radareorg/radare2) | binary | C | `NOASSERTION` | 25563 | 2026-12-03 | license unclear | UNIX-like reverse engineering framework and command-line toolset |
| [ReFirmLabs/binwalk](https://github.com/ReFirmLabs/binwalk) | binary | Rust | `MIT` | 14761 | 2026-08-11 |  | Firmware Analysis Tool |
| [Gallopsled/pwntools](https://github.com/Gallopsled/pwntools) | binary | Python | `NOASSERTION` | 13913 | 2026-11-25 | license unclear | CTF framework and exploit development library |
| [PowerShellMafia/PowerSploit](https://github.com/PowerShellMafia/PowerSploit) | binary | PowerShell | `NOASSERTION` | 13075 | 2020-08-17 | archived, license unclear, stale >4y | PowerSploit - A PowerShell Post-Exploitation Framework |
| [angr/angr](https://github.com/angr/angr) | binary | Python | `BSD-2-Clause` | 9455 | 2026-12-03 |  | A powerful and user-friendly binary analysis platform! |
| [longld/peda](https://github.com/longld/peda) | binary | Python | `NOASSERTION` | 6171 | 2024-07-29 | license unclear, stale >2y | PEDA - Python Exploit Development Assistance for GDB |
| [commixproject/commix](https://github.com/commixproject/commix) | binary | Python | `NOASSERTION` | 5923 | 2026-12-03 | license unclear | Automated Αll-in-One OS command injection exploitation tool. |
| [JonathanSalwan/ROPgadget](https://github.com/JonathanSalwan/ROPgadget) | binary | Python | `NOASSERTION` | 4528 | 2026-06-24 | license unclear | This tool lets you search your gadgets on your binaries to facilitate your ROP exploitation. R… |
| [epinna/tplmap](https://github.com/epinna/tplmap) | binary | Python | `GPL-3.0` | 4221 | 2024-04-21 | stale >2y | Server-Side Template Injection and Code Injection Detection and Exploitation Tool |
| [codingo/NoSQLMap](https://github.com/codingo/NoSQLMap) | binary | Python | `GPL-3.0` | 3375 | 2026-10-13 |  | Automated NoSQL database enumeration and web application exploitation tool. |
| [devanshbatham/ParamSpider](https://github.com/devanshbatham/ParamSpider) | binary | Python | `MIT` | 3217 | 2026-03-07 |  |  Mining URLs from dark corners of Web Archives for bug hunting/fuzzing/further probing  |
| [jtpereyda/boofuzz](https://github.com/jtpereyda/boofuzz) | binary | Python | `GPL-2.0` | 2377 | 2026-09-21 |  | A fork and successor of the Sulley Fuzzing Framework |
| [aquasecurity/trivy](https://github.com/aquasecurity/trivy) | cloud | Go | `Apache-2.0` | 39985 | 2026-12-02 |  | Find vulnerabilities, misconfigurations, secrets, SBOM in containers, Kubernetes, code reposit… |
| [prowler-cloud/prowler](https://github.com/prowler-cloud/prowler) | cloud | Python | `Apache-2.0` | 15379 | 2026-12-02 |  | Prowler is the world’s most widely used open-source cloud security platform that automates sec… |
| [anchore/grype](https://github.com/anchore/grype) | cloud | Go | `Apache-2.0` | 13392 | 2026-12-02 |  | A vulnerability scanner for container images and filesystems |
| [anchore/syft](https://github.com/anchore/syft) | cloud | Go | `Apache-2.0` | 10015 | 2026-12-02 |  | CLI tool and library for generating a Software Bill of Materials from container images and fil… |
| [bridgecrewio/checkov](https://github.com/bridgecrewio/checkov) | cloud | Python | `Apache-2.0` | 9200 | 2026-12-02 |  | Prevent cloud misconfigurations and find vulnerabilities during build-time in infrastructure a… |
| [nccgroup/ScoutSuite](https://github.com/nccgroup/ScoutSuite) | cloud | Python | `GPL-2.0` | 7893 | 2025-09-23 |  | Multi-Cloud Security Auditing Tool |
| [duo-labs/cloudmapper](https://github.com/duo-labs/cloudmapper) | cloud | JavaScript | `BSD-3-Clause` | 6290 | 2024-07-15 | stale >2y |  CloudMapper helps you analyze your Amazon Web Services (AWS) environments. |
| [volatilityfoundation/volatility3](https://github.com/volatilityfoundation/volatility3) | forensics | Python | `NOASSERTION` | 4654 | 2026-12-03 | license unclear | Volatility 3.0 development |
| [blackberry/pe_tree](https://github.com/blackberry/pe_tree) | forensics | Python | `Apache-2.0` | 1343 | 2022-07-09 | archived, stale >4y | Python module for viewing Portable Executable (PE) files in a tree-view using pefile and PyQt5… |
| [fox-it/dissect](https://github.com/fox-it/dissect) | forensics | Python | `AGPL-3.0` | 1194 | 2026-11-01 |  | Dissect is a digital forensics & incident response framework and toolset that allows you to qu… |
| [smicallef/spiderfoot](https://github.com/smicallef/spiderfoot) | intel | Python | `MIT` | 25206 | 2026-04-13 |  | SpiderFoot automates OSINT for threat intelligence and mapping your attack surface. |
| [threat9/routersploit](https://github.com/threat9/routersploit) | intel | Python | `NOASSERTION` | 13368 | 2026-05-05 | license unclear | Exploitation Framework for Embedded Devices |
| [SigmaHQ/sigma](https://github.com/SigmaHQ/sigma) | intel | Python | `NOASSERTION` | 11628 | 2026-12-02 | license unclear | Main Sigma Rule Repository |
| [SigmaHQ/sigma](https://github.com/SigmaHQ/sigma) <br><sub>requested: `Neo23x0/sigma`</sub> | intel | Python | `NOASSERTION` | 11628 | 2026-12-02 | license unclear | Main Sigma Rule Repository |
| [OpenCTI-Platform/opencti](https://github.com/OpenCTI-Platform/opencti) | intel | TypeScript | `NOASSERTION` | 10489 | 2026-12-03 | license unclear | Open Cyber Threat Intelligence Platform |
| [VirusTotal/yara](https://github.com/VirusTotal/yara) | intel | C | `BSD-3-Clause` | 10084 | 2026-11-24 |  | The pattern matching swiss knife |
| [AFLplusplus/AFLplusplus](https://github.com/AFLplusplus/AFLplusplus) | intel | C | `AGPL-3.0` | 6922 | 2026-12-02 |  | AFL++ is a state-of-the-art fuzzer, and #1 in benchmarks. It was originally based on AFL. Toda… |
| [MISP/MISP](https://github.com/MISP/MISP) | intel | PHP | `AGPL-3.0` | 6722 | 2026-12-02 |  | MISP (core software) - Open Source Threat Intelligence and Sharing Platform |
| [lanmaster53/recon-ng](https://github.com/lanmaster53/recon-ng) | intel | Python | `GPL-3.0` | 6082 | 2026-10-05 |  | Open Source Intelligence gathering tool aimed at reducing the time spent harvesting informatio… |
| [Yara-Rules/rules](https://github.com/Yara-Rules/rules) | intel | YARA | `GPL-2.0` | 4977 | 2024-04-17 | stale >2y | Repository of yara rules |
| [intelowlproject/IntelOwl](https://github.com/intelowlproject/IntelOwl) | intel | Python | `AGPL-3.0` | 4847 | 2026-12-02 |  | IntelOwl: manage your Threat Intelligence at scale |
| [mandiant/flare-floss](https://github.com/mandiant/flare-floss) | intel | Python | `Apache-2.0` | 4251 | 2026-12-01 |  | FLARE Obfuscated String Solver - Automatically extract obfuscated strings from malware. |
| [ivre/ivre](https://github.com/ivre/ivre) | intel | Python | `GPL-3.0` | 4235 | 2026-11-20 |  | Network recon framework. Build your own, self-hosted and fully-controlled alternatives to Shod… |
| [kevoreilly/CAPEv2](https://github.com/kevoreilly/CAPEv2) | intel | Python | `NOASSERTION` | 3728 | 2026-12-02 | license unclear | Malware Configuration And Payload Extraction |
| [xnl-h4ck3r/waymore](https://github.com/xnl-h4ck3r/waymore) | intel | Python | `MIT` | 2808 | 2026-06-11 |  | Find way more from the Wayback Machine, Common Crawl, Alien Vault OTX, URLScan, VirusTotal, Gh… |
| [mitre/cti](https://github.com/mitre/cti) | intel | — | `NOASSERTION` | 2176 | 2026-11-05 | license unclear | Cyber Threat Intelligence Repository expressed in STIX 2.0 |
| [AlephNullSK/dnsgen](https://github.com/AlephNullSK/dnsgen) <br><sub>requested: `ProjectAnte/dnsgen`</sub> | intel | Python | `MIT` | 1084 | 2025-01-03 |  | DNSGen is a powerful and flexible DNS name permutation tool designed for security researchers … |
| [paramiko/paramiko](https://github.com/paramiko/paramiko) | library | Python | `LGPL-2.1` | 9924 | 2026-10-18 |  | The leading native Python SSHv2 protocol library. |
| [nabla-c0d3/sslyze](https://github.com/nabla-c0d3/sslyze) | library | Python | `AGPL-3.0` | 3804 | 2026-11-29 |  | Fast and powerful SSL/TLS scanning library. |
| [pyserial/pyserial](https://github.com/pyserial/pyserial) | library | Python | `NOASSERTION` | 3605 | 2026-05-19 | license unclear | Python serial port access library |
| [pyca/pyopenssl](https://github.com/pyca/pyopenssl) | library | Python | `Apache-2.0` | 942 | 2026-12-02 |  | A Python wrapper around the OpenSSL library |
| [skylot/jadx](https://github.com/skylot/jadx) | mobile | Java | `Apache-2.0` | 52160 | 2026-11-25 |  | Dex to Java decompiler |
| [iBotPeaches/Apktool](https://github.com/iBotPeaches/Apktool) | mobile | Java | `Apache-2.0` | 27457 | 2026-12-01 |  | A tool for reverse engineering Android apk files |
| [frida/frida](https://github.com/frida/frida) | mobile | Meson | `NOASSERTION` | 23121 | 2026-12-02 | license unclear | Main repo for hosting release binaries |
| [MobSF/Mobile-Security-Framework-MobSF](https://github.com/MobSF/Mobile-Security-Framework-MobSF) | mobile | Python | `GPL-3.0` | 22417 | 2026-12-02 |  | Mobile Security Framework (MobSF) is an automated, all-in-one mobile application (Android/iOS/… |
| [sensepost/objection](https://github.com/sensepost/objection) <br><sub>requested: `objectionary/objection`</sub> | mobile | Python | `GPL-3.0` | 9547 | 2026-10-27 | corrected URL | 📱 objection - runtime mobile exploration |
| [androguard/androguard](https://github.com/androguard/androguard) | mobile | Python | `Apache-2.0` | 6475 | 2026-10-25 |  | Reverse engineering and pentesting for Android applications  |
| [codingo/VHostScan](https://github.com/codingo/VHostScan) | mobile | Python | `GPL-3.0` | 1315 | 2025-08-18 |  | A virtual host scanner that performs reverse lookups, can be used with pivot tools, detect cat… |
| [sherlock-project/sherlock](https://github.com/sherlock-project/sherlock) | network | Python | `MIT` | 120555 | 2026-12-03 |  | Hunt down social media accounts by username across social networks |
| [mitmproxy/mitmproxy](https://github.com/mitmproxy/mitmproxy) | network | Python | `MIT` | 47304 | 2026-12-02 |  | An interactive TLS-capable intercepting HTTP proxy for penetration testers and software develo… |
| [robertdavidgraham/masscan](https://github.com/robertdavidgraham/masscan) | network | C | `AGPL-3.0` | 26200 | 2026-10-05 |  | TCP port scanner, spews SYN packets asynchronously, scanning entire Internet in under 5 minute… |
| [fortra/impacket](https://github.com/fortra/impacket) | network | Python | `NOASSERTION` | 16351 | 2026-12-02 | license unclear | Impacket is a collection of Python classes for working with network protocols. |
| [nmap/nmap](https://github.com/nmap/nmap) | network | C | `NOASSERTION` | 14181 | 2026-11-30 | license unclear | Nmap - the Network Mapper. Github mirror of official SVN repository. |
| [secdev/scapy](https://github.com/secdev/scapy) | network | Python | `GPL-2.0` | 12725 | 2026-12-01 |  | Scapy: the Python-based interactive packet manipulation program & library. |
| [byt3bl33d3r/CrackMapExec](https://github.com/byt3bl33d3r/CrackMapExec) | network | Python | `BSD-2-Clause` | 9189 | 2023-12-06 | archived, stale >2y | A swiss army knife for pentesting networks |
| [bee-san/pyWhat](https://github.com/bee-san/pyWhat) <br><sub>requested: `pyWhat/pyWhat`</sub> | network | Python | `MIT` | 7363 | 2026-11-05 | corrected URL | 🐸 Identify anything. pyWhat easily lets you identify emails, IP addresses, and more. Feed it a… |
| [OISF/suricata](https://github.com/OISF/suricata) | network | C | `GPL-2.0` | 6965 | 2026-12-02 |  | Suricata is a network Intrusion Detection System, Intrusion Prevention System and Network Secu… |
| [Pennyw0rth/NetExec](https://github.com/Pennyw0rth/NetExec) | network | Python | `BSD-2-Clause` | 6081 | 2026-12-02 |  | The Network Execution Tool |
| [elceef/dnstwist](https://github.com/elceef/dnstwist) | network | Python | `Apache-2.0` | 5803 | 2025-04-15 |  | Domain name permutation engine for detecting homograph phishing attacks, typo squatting, and b… |
| [darkoperator/dnsrecon](https://github.com/darkoperator/dnsrecon) | network | Python | `GPL-2.0` | 3099 | 2026-11-25 |  | DNS Enumeration Script |
| [rthalley/dnspython](https://github.com/rthalley/dnspython) | network | Python | `NOASSERTION` | 2699 | 2026-11-29 | license unclear | a powerful DNS toolkit for python |
| [mschwager/fierce](https://github.com/mschwager/fierce) | network | Python | `GPL-3.0` | 1831 | 2024-08-28 | stale >2y | A DNS reconnaissance tool for locating non-contiguous IP space. |
| [kbandla/dpkt](https://github.com/kbandla/dpkt) | network | Python | `NOASSERTION` | 1163 | 2024-07-26 | license unclear, stale >2y | fast, simple packet creation / parsing, with definitions for the basic TCP/IP protocols |
| [vortexau/dnsvalidator](https://github.com/vortexau/dnsvalidator) | network | Python | `GPL-3.0` | 755 | 2026-09-14 |  | Maintains a list of IPv4 DNS servers by verifying them against baseline servers, and ensuring … |
| [dugsong/pypcap](https://github.com/dugsong/pypcap) <br><sub>requested: `naim94a/pcap`</sub> | network | Python | `NOASSERTION` | 118 | 2015-06-14 | license unclear, stale >4y, corrected URL | Automatically exported from code.google.com/p/pypcap |
| [laramies/theHarvester](https://github.com/laramies/theHarvester) | osint | Python | `GPL-2.0` | 18530 | 2026-12-02 |  | E-mails, subdomains and names Harvester - OSINT  |
| [projectdiscovery/subfinder](https://github.com/projectdiscovery/subfinder) | osint | Go | `MIT` | 14912 | 2026-12-03 |  | Fast passive subdomain enumeration tool. |
| [aboul3la/Sublist3r](https://github.com/aboul3la/Sublist3r) | osint | Python | `GPL-2.0` | 11107 | 2024-08-02 | stale >2y | Fast subdomains enumeration tool for penetration testers |
| [SpiderLabs/HostHunter](https://github.com/SpiderLabs/HostHunter) | osint | Python | `MIT` | 1179 | 2023-03-30 | stale >2y | HostHunter a recon tool for discovering hostnames using OSINT techniques. |
| [atenreiro/opensquat](https://github.com/atenreiro/opensquat) | osint | Python | `GPL-3.0` | 992 | 2026-10-27 |  | openSquat is an open-source tool that detects look-alike domains impersonating your brand, by … |
| [m8sec/subscraper](https://github.com/m8sec/subscraper) | osint | Python | `GPL-3.0` | 983 | 2024-06-19 | stale >2y | Subdomain and target enumeration tool built for offensive security testing |
| [RevoltSecurities/Subdominator](https://github.com/RevoltSecurities/Subdominator) | osint | Python | `MIT` | 815 | 2026-10-07 |  | SubDominator helps you discover subdomains associated with a target domain efficiently and wit… |
| [trufflesecurity/trufflehog](https://github.com/trufflesecurity/trufflehog) | other | Go | `AGPL-3.0` | 29854 | 2026-12-03 |  | Find, verify, and analyze leaked credentials |
| [semgrep/semgrep](https://github.com/semgrep/semgrep) | other | C | `LGPL-2.1` | 18162 | 2026-12-03 |  | Lightweight static analysis for many languages. Find bug variants with patterns that look like… |
| [owasp-amass/amass](https://github.com/owasp-amass/amass) <br><sub>requested: `OWASP/Amass`</sub> | other | Go | `NOASSERTION` | 15590 | 2026-12-03 | license unclear | In-depth attack surface mapping and asset discovery |
| [horsicq/Detect-It-Easy](https://github.com/horsicq/Detect-It-Easy) | other | JavaScript | `MIT` | 12060 | 2026-12-03 |  | Program for determining types of files for Windows, Linux and MacOS. |
| [blacklanternsecurity/bbot](https://github.com/blacklanternsecurity/bbot) | other | Python | `AGPL-3.0` | 11436 | 2026-12-02 |  | The recursive internet scanner for hackers. 🧡 |
| [stamparm/maltrail](https://github.com/stamparm/maltrail) | other | Python | `MIT` | 8671 | 2026-12-02 |  | Malicious traffic detection system |
| [PyCQA/bandit](https://github.com/PyCQA/bandit) | other | Python | `Apache-2.0` | 8415 | 2026-11-30 |  | Bandit is a tool designed to find common security issues in Python code. |
| [ossf/scorecard](https://github.com/ossf/scorecard) | other | Go | `Apache-2.0` | 5891 | 2026-11-27 |  | OpenSSF Scorecard - Security health metrics for Open Source |
| [GhostPack/Rubeus](https://github.com/GhostPack/Rubeus) | other | C# | `NOASSERTION` | 5255 | 2026-05-21 | license unclear | Trying to tame the three-headed dog. |
| [ahupp/python-magic](https://github.com/ahupp/python-magic) | other | Python | `NOASSERTION` | 2926 | 2026-10-14 | license unclear | A python wrapper for libmagic |
| [Checkmarx/kics](https://github.com/Checkmarx/kics) | other | Open Policy Agent | `Apache-2.0` | 2758 | 2026-12-02 |  | Find security vulnerabilities, compliance issues, and infrastructure misconfigurations early i… |
| [vladko312/SSTImap](https://github.com/vladko312/SSTImap) | other | Python | `GPL-3.0` | 1750 | 2026-08-25 |  | Automatic SSTI detection tool with interactive interface |
| [google/atheris](https://github.com/google/atheris) | other | Python | `Apache-2.0` | 1707 | 2026-06-17 |  |  |
| [SamJoan/droopescan](https://github.com/SamJoan/droopescan) | other | HTML | `AGPL-3.0` | 1456 | 2024-01-19 | stale >2y | A plugin-based scanner that aids security researchers in identifying issues with several CMSs,… |
| [laramies/metagoofil](https://github.com/laramies/metagoofil) | other | Python | `GPL-2.0` | 1381 | 2024-03-21 | stale >2y | Metadata harvester |
| [codingo/Interlace](https://github.com/codingo/Interlace) <br><sub>requested: `byt3bl33d3r/Interlace`</sub> | other | Python | `GPL-3.0` | 1304 | 2025-09-12 | corrected URL | Easily turn single threaded command line applications into a fast, multi-threaded application … |
| [construct/construct](https://github.com/construct/construct) | other | Python | `NOASSERTION` | 1025 | 2025-04-22 | license unclear | Construct: Declarative data structures for python that allow symmetric parsing and building |
| [xnl-h4ck3r/xnldorker](https://github.com/xnl-h4ck3r/xnldorker) | other | Python | `MIT` | 373 | 2026-04-23 |  | Gather results of dorks across a number of search engines |
| [gitleaks/gitleaks](https://github.com/gitleaks/gitleaks) | supply-chain | Go | `MIT` | 31517 | 2026-11-25 |  | Find secrets with Gitleaks 🔑 |
| [pyca/cryptography](https://github.com/pyca/cryptography) | supply-chain | Python | `NOASSERTION` | 7869 | 2026-12-02 | license unclear | cryptography is a package designed to expose cryptographic primitives and recipes to Python de… |
| [obheda12/GitDorker](https://github.com/obheda12/GitDorker) | supply-chain | Python | `none` | 2600 | 2024-08-03 | no license, stale >2y | A Python program to scrape secrets from GitHub through usage of a large repository of dorks. |
| [m4ll0k/SecretFinder](https://github.com/m4ll0k/SecretFinder) | supply-chain | Python | `GPL-3.0` | 2564 | 2024-05-26 | stale >2y | SecretFinder - A python script for find sensitive data (apikeys, accesstoken,jwt,..) and searc… |
| [xnl-h4ck3r/xnLinkFinder](https://github.com/xnl-h4ck3r/xnLinkFinder) | supply-chain | Python | `none` | 1601 | 2026-03-08 | no license | A python tool used to discover endpoints, potential parameters, a target specific wordlist for… |
| [secretlint/secretlint](https://github.com/secretlint/secretlint) | supply-chain | TypeScript | `MIT` | 1513 | 2026-12-02 |  | Pluggable linting tool to prevent committing credential. |
| [github/spec-kit](https://github.com/github/spec-kit) | tooling | Python | `MIT` | 153570 | 2026-12-02 |  | 💫 Toolkit to help you get started with SDD or any other process! |
| [knownsec/pocsuite3](https://github.com/knownsec/pocsuite3) | tooling | Python | `NOASSERTION` | 3883 | 2025-02-28 | license unclear | pocsuite3 is an open-sourced remote vulnerability testing framework developed by the Knownsec … |
| [lxml/lxml](https://github.com/lxml/lxml) | tooling | Python | `BSD-3-Clause` | 3083 | 2026-12-02 |  | The lxml XML toolkit for Python |
| [psf/requests](https://github.com/psf/requests) | web | Python | `Apache-2.0` | 54858 | 2026-11-02 |  | A simple, yet elegant, HTTP library. |
| [soxoj/maigret](https://github.com/soxoj/maigret) | web | Python | `MIT` | 41538 | 2026-12-03 |  | 🕵️‍♂️ Collect a dossier on a person by username from 6K websites |
| [rapid7/metasploit-framework](https://github.com/rapid7/metasploit-framework) | web | Ruby | `NOASSERTION` | 39734 | 2026-12-02 | license unclear | Metasploit Framework |
| [sqlmapproject/sqlmap](https://github.com/sqlmapproject/sqlmap) | web | Python | `NOASSERTION` | 39124 | 2026-12-02 | license unclear | Automatic SQL injection and database takeover tool |
| [aio-libs/aiohttp](https://github.com/aio-libs/aiohttp) | web | Python | `Apache-2.0` | 16630 | 2026-12-02 |  | Asynchronous HTTP client/server framework for asyncio and Python |
| [encode/httpx](https://github.com/encode/httpx) | web | Python | `BSD-3-Clause` | 15931 | 2026-11-26 |  | A next generation HTTP client for Python. 🦋 |
| [s0md3v/XSStrike](https://github.com/s0md3v/XSStrike) | web | Python | `GPL-3.0` | 15295 | 2025-04-26 |  | Most advanced XSS scanner. |
| [maurosoria/dirsearch](https://github.com/maurosoria/dirsearch) | web | Python | `none` | 15144 | 2026-12-02 | no license | Web path scanner |
| [s0md3v/Photon](https://github.com/s0md3v/Photon) | web | Python | `GPL-3.0` | 13454 | 2026-10-17 |  | Incredibly fast crawler designed for OSINT. |
| [urbanadventurer/WhatWeb](https://github.com/urbanadventurer/WhatWeb) | web | Ruby | `GPL-2.0` | 7048 | 2026-04-02 |  | Next generation web scanner |
| [ticarpi/jwt_tool](https://github.com/ticarpi/jwt_tool) | web | Python | `GPL-3.0` | 6833 | 2025-05-01 |  | :snake: A toolkit for testing, tweaking and cracking JSON Web Tokens |
| [EnableSecurity/wafw00f](https://github.com/EnableSecurity/wafw00f) | web | Python | `BSD-3-Clause` | 6613 | 2026-04-19 |  | WAFW00F allows one to identify and fingerprint Web Application Firewall (WAF) products protect… |
| [s0md3v/Arjun](https://github.com/s0md3v/Arjun) | web | Python | `AGPL-3.0` | 6467 | 2025-02-20 |  | HTTP parameter discovery suite. |
| [GerbenJavado/LinkFinder](https://github.com/GerbenJavado/LinkFinder) | web | Python | `MIT` | 4486 | 2024-04-13 | stale >2y | A python script that finds endpoints in JavaScript files |
| [guelfoweb/knockpy](https://github.com/guelfoweb/knockpy) <br><sub>requested: `guelfoweb/knock`</sub> | web | Python | `GPL-3.0` | 4213 | 2026-02-19 |  | Knock Subdomain Scan |
| [foospidy/payloads](https://github.com/foospidy/payloads) | web | Shell | `GPL-3.0` | 4013 | 2023-05-15 | stale >2y | Git All the Payloads! A collection of web attack payloads. |
| [Ekultek/WhatWaf](https://github.com/Ekultek/WhatWaf) | web | Python | `NOASSERTION` | 2940 | 2024-08-11 | license unclear, stale >2y | Detect and bypass web application firewalls and protection systems |
| [arthaud/git-dumper](https://github.com/arthaud/git-dumper) | web | Python | `MIT` | 2721 | 2026-09-06 |  | A tool to dump a git repository from a website |
| [UnaPibaGeek/ctfr](https://github.com/UnaPibaGeek/ctfr) | web | Python | `GPL-3.0` | 2140 | 2024-01-02 | stale >2y | Abusing Certificate Transparency logs for getting HTTPS websites subdomains. |
| [defparam/smuggler](https://github.com/defparam/smuggler) | web | Python | `MIT` | 2124 | 2024-01-02 | stale >2y | Smuggler - An HTTP Request Smuggling / Desync testing tool written in Python 3 |
| [nikitastupin/clairvoyance](https://github.com/nikitastupin/clairvoyance) | web | Python | `Apache-2.0` | 1562 | 2025-12-05 |  | Obtain GraphQL API schema even if the introspection is disabled |
| [s0md3v/Corsy](https://github.com/s0md3v/Corsy) | web | Python | `GPL-3.0` | 1546 | 2022-09-17 | stale >4y | CORS Misconfiguration Scanner |
| [denandz/sourcemapper](https://github.com/denandz/sourcemapper) | web | Go | `BSD-3-Clause` | 1475 | 2026-07-24 |  | Extract JavaScript source trees from Sourcemap files |
| [santoru/shcheck](https://github.com/santoru/shcheck) | web | Python | `GPL-3.0` | 857 | 2026-03-07 |  | A basic tool to check security headers of a website |
| [dolevf/graphql-cop](https://github.com/dolevf/graphql-cop) | web | Python | `MIT` | 703 | 2025-11-20 |  | Security Auditor Utility for GraphQL APIs |
| [python-hyper/h11](https://github.com/python-hyper/h11) | web | Python | `MIT` | 574 | 2025-04-24 |  | A pure-Python, bring-your-own-I/O implementation of HTTP/1.1 |
| [xnl-h4ck3r/urless](https://github.com/xnl-h4ck3r/urless) | web | Python | `none` | 389 | 2026-03-08 | no license | De-clutter a list of URLs |
| [wifiphisher/wifiphisher](https://github.com/wifiphisher/wifiphisher) | wireless | Python | `GPL-3.0` | 15028 | 2026-05-22 |  | The Rogue Access Point Framework |
| [jopohl/urh](https://github.com/jopohl/urh) | wireless | Python | `GPL-3.0` | 12637 | 2025-12-19 | archived | Universal Radio Hacker: Investigate Wireless Protocols Like A Boss |
| [derv82/wifite2](https://github.com/derv82/wifite2) | wireless | Python | `GPL-2.0` | 8299 | 2026-08-05 |  | Rewrite of the popular wireless network auditor, "wifite" |
| [aircrack-ng/aircrack-ng](https://github.com/aircrack-ng/aircrack-ng) | wireless | C | `GPL-2.0` | 7999 | 2026-10-09 |  | WiFi security auditing tools suite |
| [kismetwireless/kismet](https://github.com/kismetwireless/kismet) | wireless | C++ | `NOASSERTION` | 2278 | 2026-12-02 | license unclear | Github mirror of official Kismet repository |
| [whad-team/whad-client](https://github.com/whad-team/whad-client) | wireless | Python | `MIT` | 354 | 2026-11-23 |  | Wireless Hacking Devices Protocol client |

## Discovered repositories

Found with GitHub topic queries (`topic:<topic> language:python stars:5..2000`), de-duplicated against the seeds. These are discovery-level candidates, not yet source-audited.

| Repository | Topic | Lang | License | Stars | Last push | Notes | Description |
|---|---|---|---|---:|---|---|---|
| [ASCIT31/Dark-Moon](https://github.com/ASCIT31/Dark-Moon) | active-directory | Python | `AGPL-3.0` | 1352 | 2026-11-22 |  | Open-source autonomous AI penetration testing. 50 specialist agents across web, API, cloud, Ac… |
| [PlumHound/PlumHound](https://github.com/PlumHound/PlumHound) | active-directory | Python | `GPL-3.0` | 1343 | 2026-11-20 |  | Bloodhound Reporting for Blue and Purple Teams |
| [the-useless-one/pywerview](https://github.com/the-useless-one/pywerview) | active-directory | Python | `GPL-3.0` | 1156 | 2026-04-21 |  | A (partial) Python rewriting of PowerSploit's PowerView |
| [Mafifrizi/ARES](https://github.com/Mafifrizi/ARES) | active-directory | Python | `MIT` | 1153 | 2026-11-12 |  | ARES - authorized red-team engagement automation with dashboard, campaign scope, module orches… |
| [0xdea/tactical-exploitation](https://github.com/0xdea/tactical-exploitation) | active-directory | Python | `MIT` | 867 | 2026-11-16 |  | Modern tactical exploitation toolkit. |
| [ADScanPro/adscan](https://github.com/ADScanPro/adscan) | active-directory | Python | `NOASSERTION` | 799 | 2026-11-25 | license unclear | Free Active Directory pentesting CLI for Linux, macOS and Windows. Automates AD and LDAP enume… |
| [r1cksec/cheatsheets](https://github.com/r1cksec/cheatsheets) | active-directory | Python | `none` | 718 | 2026-10-24 | no license | Collection of knowledge about information security |
| [d4em0n/exrop](https://github.com/d4em0n/exrop) | binary-exploitation | Python | `MIT` | 313 | 2026-03-20 |  | Automatic ROPChain Generation |
| [Karmaz95/Snake_Apple](https://github.com/Karmaz95/Snake_Apple) | binary-exploitation | Python | `GPL-3.0` | 305 | 2026-10-04 |  | Articles and tools related to research in the Apple environment (mainly macOS). |
| [jon-brandy/hackthebox](https://github.com/jon-brandy/hackthebox) | binary-exploitation | Python | `AGPL-3.0` | 205 | 2026-09-19 |  | My WriteUps for HackTheBox CTFs, Machines, and Sherlocks. |
| [Adamkadaban/LearnPwn](https://github.com/Adamkadaban/LearnPwn) | binary-exploitation | Python | `none` | 194 | 2026-09-04 | no license | Learn Binary Exploitation with sample problems and solutions |
| [vivian-dai/PicoCTF2021-Writeup](https://github.com/vivian-dai/PicoCTF2021-Writeup) | binary-exploitation | Python | `GPL-3.0` | 173 | 2024-01-19 | stale >2y | Solutions (that we managed to find) for the 2021 PicoCTF |
| [onealmond/hacking-lab](https://github.com/onealmond/hacking-lab) | binary-exploitation | Python | `MIT` | 147 | 2023-03-22 | stale >2y | Stop Learning, Start Hacking |
| [Ali-hey-0/nightmare-exploit-roadmap](https://github.com/Ali-hey-0/nightmare-exploit-roadmap) | binary-exploitation | Python | `none` | 140 | 2026-01-01 | no license | A structured binary exploitation curriculum covering stack, heap, mitigations, ROP, and automa… |
| [Valentin-Metz/writeup_factorio](https://github.com/Valentin-Metz/writeup_factorio) | binary-exploitation | Python | `none` | 90 | 2024-01-10 | no license, stale >2y | Writeup of a remote code execution in Factorio by supplying a modified save file. |
| [jonrau1/ElectricEye](https://github.com/jonrau1/ElectricEye) | cloud-security | Python | `Apache-2.0` | 1046 | 2026-02-09 |  | ElectricEye is a multi-cloud, multi-SaaS Python CLI tool for Asset Management, Security Postur… |
| [cdxiaodong/cain-agent](https://github.com/cdxiaodong/cain-agent) | cloud-security | Python | `Apache-2.0` | 964 | 2026-10-14 |  | Real-world AI penetration testing engineer for authorized assessments — built-in cloud module … |
| [Aabyss-Team/awsKeyTools](https://github.com/Aabyss-Team/awsKeyTools) | cloud-security | Python | `MIT` | 397 | 2023-07-18 | stale >2y | AWS云平台 AccessKey 泄漏利用工具 |
| [vectra-ai-research/Halberd](https://github.com/vectra-ai-research/Halberd) | cloud-security | Python | `GPL-3.0` | 375 | 2026-04-08 |  | Halberd : Multi-Cloud Agentic Attack Tool |
| [AabyssZG/Docker-TCP-Scan](https://github.com/AabyssZG/Docker-TCP-Scan) | cloud-security | Python | `GPL-3.0` | 340 | 2024-08-27 | stale >2y | 旨在以攻促防，针对Docker TCP socket的开源利用工具 |
| [cado-security/cloudgrep](https://github.com/cado-security/cloudgrep) | cloud-security | Python | `Apache-2.0` | 336 | 2026-03-14 |  | cloudgrep is grep for cloud storage |
| [mazen160/tfquery](https://github.com/mazen160/tfquery) | cloud-security | Python | `MIT` | 331 | 2022-10-27 | stale >4y | tfquery: Run SQL queries on your Terraform infrastructure. Query resources and analyze its con… |
| [emalderson/ThePhish](https://github.com/emalderson/ThePhish) | digital-forensics | Python | `AGPL-3.0` | 1389 | 2024-08-01 | stale >2y | ThePhish: an automated phishing email analysis tool |
| [yampelo/beagle](https://github.com/yampelo/beagle) | digital-forensics | Python | `MIT` | 1358 | 2022-12-13 | stale >2y | Beagle is an incident response and digital forensics tool which transforms security logs and d… |
| [6abd/horus](https://github.com/6abd/horus) | digital-forensics | Python | `GPL-3.0` | 1191 | 2026-07-29 |  | An OSINT / digital forensics tool built in Python |
| [7onez/cti-expert](https://github.com/7onez/cti-expert) | digital-forensics | Python | `NOASSERTION` | 630 | 2026-11-24 | license unclear | CTI Expert — Cyber Threat Intelligence & OSINT analysis skill for Claude Code / Codex. 120+ co… |
| [dfirtrack/dfirtrack](https://github.com/dfirtrack/dfirtrack) | digital-forensics | Python | `NOASSERTION` | 542 | 2026-01-13 | license unclear | DFIRTrack - The Incident Response Tracking Application |
| [mantisfury/ArkhamMirror](https://github.com/mantisfury/ArkhamMirror) | digital-forensics | Python | `MIT` | 510 | 2026-12-02 |  | Local-first AI-powered document intelligence platform for investigative journalism |
| [TheHive-Project/Cortex-Analyzers](https://github.com/TheHive-Project/Cortex-Analyzers) | digital-forensics | Python | `AGPL-3.0` | 494 | 2026-11-27 |  | Cortex Analyzers Repository |
| [RealityNet/kobackupdec](https://github.com/RealityNet/kobackupdec) | digital-forensics | Python | `MIT` | 357 | 2026-12-01 |  | Huawei backup decryptor |
| [Lazza/Fuji](https://github.com/Lazza/Fuji) | digital-forensics | Python | `GPL-3.0` | 330 | 2026-06-02 |  | macOS forensic acquisition made simple |
| [Doble-2/osint-d2](https://github.com/Doble-2/osint-d2) | digital-forensics | Python | `MIT` | 300 | 2026-11-21 |  | Agentic OSINT toolkit. Autonomous identity triangulation, 6-dimension cognitive profiling, bre… |
| [Xyntax/POC-T](https://github.com/Xyntax/POC-T) | exploitation | Python | `none` | 1940 | 2022-03-28 | no license, stale >4y | 渗透测试插件化并发框架 / Open-sourced remote vulnerability PoC/EXP framework |
| [t3l3machus/toxssin](https://github.com/t3l3machus/toxssin) | exploitation | Python | `MIT` | 1499 | 2025-01-19 |  | An XSS exploitation command-line interface and payload generator. |
| [stong/how-to-exploit-a-double-free](https://github.com/stong/how-to-exploit-a-double-free) | exploitation | Python | `none` | 1389 | 2025-01-31 | no license | How to exploit a double free vulnerability in 2021. Use After Free for Dummies |
| [0xricksanchez/paper_collection](https://github.com/0xricksanchez/paper_collection) | exploitation | Python | `none` | 1365 | 2025-02-21 | no license | Academic papers related to fuzzing, binary analysis, and exploit dev, which I want to read or … |
| [GamehunterKaan/AutoPWN-Suite](https://github.com/GamehunterKaan/AutoPWN-Suite) | exploitation | Python | `Apache-2.0` | 1166 | 2026-12-02 |  | AutoPWN Suite is a project for scanning vulnerabilities and exploiting systems automatically. |
| [nccgroup/featherduster](https://github.com/nccgroup/featherduster) | exploitation | Python | `BSD-3-Clause` | 1141 | 2021-12-02 | stale >4y | An automated, modular cryptanalysis tool; i.e., a Weapon of Math Destruction |
| [safebuffer/sam-the-admin](https://github.com/safebuffer/sam-the-admin) | exploitation | Python | `none` | 1072 | 2022-07-10 | no license, stale >4y | Exploiting CVE-2021-42278 and CVE-2021-42287 to impersonate DA from standard domain user  |
| [konatabrk/shellen](https://github.com/konatabrk/shellen) | exploitation | Python | `MIT` | 909 | 2021-02-26 | stale >4y | :cherry_blossom: Interactive shellcoding environment to easily craft shellcodes |
| [fkie-cad/FACT_core](https://github.com/fkie-cad/FACT_core) | firmware-analysis | Python | `GPL-3.0` | 1480 | 2026-12-02 |  | Firmware Analysis and Comparison Tool |
| [chris-ritsen/samsung-tv-root](https://github.com/chris-ritsen/samsung-tv-root) | firmware-analysis | Python | `Unlicense` | 628 | 2026-11-14 |  | Samsung Tizen root |
| [e-m-b-a/embark](https://github.com/e-m-b-a/embark) | firmware-analysis | Python | `MIT` | 399 | 2026-11-16 |  | EMBArk - The firmware security scanning environment |
| [patois/IDACyber](https://github.com/patois/IDACyber) | firmware-analysis | Python | `MIT` | 296 | 2022-12-06 | stale >2y | Data Visualization Plugin for IDA Pro |
| [Last-emo-boy/rikune](https://github.com/Last-emo-boy/rikune) | firmware-analysis | Python | `MIT` | 240 | 2026-12-03 |  | Universal Cross-Platform Reverse-Engineering & Binary Analysis Engine (CLI · MCP · Bridges) — … |
| [quarkslab/pyrrha](https://github.com/quarkslab/pyrrha) | firmware-analysis | Python | `Apache-2.0` | 174 | 2026-10-21 |  | A tool for firmware cartography |
| [EncidXVII/claude-reverse-engineering-skill](https://github.com/EncidXVII/claude-reverse-engineering-skill) | firmware-analysis | Python | `NOASSERTION` | 78 | 2026-11-19 | license unclear | Reverse engineering skill for Claude Code and other AI coding agents. |
| [fkie-cad/LuckyCAT](https://github.com/fkie-cad/LuckyCAT) | firmware-analysis | Python | `GPL-3.0` | 70 | 2020-07-24 | stale >4y | A distributed fuzzing management framework |
| [soyersoyer/basefind2](https://github.com/soyersoyer/basefind2) | firmware-analysis | Python | `MIT` | 60 | 2022-05-02 | stale >4y | A faster firmware base address scanner. |
| [googleprojectzero/domato](https://github.com/googleprojectzero/domato) | fuzzing | Python | `Apache-2.0` | 1788 | 2024-11-26 | stale >2y | DOM fuzzer |
| [Dropnation/contract-fuzzer](https://github.com/Dropnation/contract-fuzzer) | fuzzing | Python | `MIT` | 1415 | 2026-10-20 |  | Ethereum smart contract fuzzer |
| [0xacb/recollapse](https://github.com/0xacb/recollapse) | fuzzing | Python | `MIT` | 1388 | 2025-08-07 |  | REcollapse is a helper tool for black-box regex fuzzing to bypass validations and discover nor… |
| [pschanely/CrossHair](https://github.com/pschanely/CrossHair) | fuzzing | Python | `NOASSERTION` | 1375 | 2026-12-03 | license unclear | An analysis tool for Python that blurs the line between testing and type systems. |
| [google/fuzzbench](https://github.com/google/fuzzbench) | fuzzing | Python | `Apache-2.0` | 1213 | 2026-12-02 |  | FuzzBench - Fuzzer benchmarking as a service. |
| [cpuu/awesome-fuzzing](https://github.com/cpuu/awesome-fuzzing) | fuzzing | Python | `CC0-1.0` | 1029 | 2026-09-14 |  | A curated list of awesome Fuzzing(or Fuzz Testing) for software security |
| [pr0v3rbs/FirmAE](https://github.com/pr0v3rbs/FirmAE) | fuzzing | Python | `MIT` | 979 | 2026-06-24 |  | Towards Large-Scale Emulation of IoT Firmware for Dynamic Analysis |
| [Neo23x0/yarGen](https://github.com/Neo23x0/yarGen) | malware-analysis | Python | `NOASSERTION` | 1828 | 2026-01-10 | license unclear | yarGen is a generator for YARA rules |
| [ev-flow/quark-engine](https://github.com/ev-flow/quark-engine) | malware-analysis | Python | `GPL-3.0` | 1752 | 2026-12-02 |  |  |
| [ergrelet/unlicense](https://github.com/ergrelet/unlicense) | malware-analysis | Python | `GPL-3.0` | 1548 | 2023-08-19 | stale >2y | Dynamic unpacker and import fixer for Themida/WinLicense 2.x and 3.x. |
| [LING71671/open-reverselab](https://github.com/LING71671/open-reverselab) | malware-analysis | Python | `Apache-2.0` | 1410 | 2026-11-30 |  | Open-source AI reverse-engineering workspace with a desktop app, red / blue / both analysis, p… |
| [CERT-Polska/drakvuf-sandbox](https://github.com/CERT-Polska/drakvuf-sandbox) | malware-analysis | Python | `NOASSERTION` | 1381 | 2026-11-30 | license unclear | DRAKVUF Sandbox - automated hypervisor-level malware analysis system |
| [2akouwu/reverify](https://github.com/2akouwu/reverify) | malware-analysis | Python | `MIT` | 1358 | 2026-11-01 |  | Stop your AI from making things up — it proposes, deterministic tools decide, every claim chec… |
| [tomchop/malcom](https://github.com/tomchop/malcom) | malware-analysis | Python | `NOASSERTION` | 1171 | 2017-11-29 | license unclear, stale >4y | Malcom - Malware Communications Analyzer |
| [decalage2/ViperMonkey](https://github.com/decalage2/ViperMonkey) | malware-analysis | Python | `none` | 1132 | 2024-07-10 | no license, stale >2y | A VBA parser and emulation engine to analyze malicious macros. |
| [GoSecure/malboxes](https://github.com/GoSecure/malboxes) | malware-analysis | Python | `GPL-3.0` | 1047 | 2021-08-23 | stale >4y | Builds malware analysis Windows VMs so that you don't have to. |
| [qeeqbox/honeypots](https://github.com/qeeqbox/honeypots) | malware-analysis | Python | `AGPL-3.0` | 990 | 2025-12-03 |  | 30 different honeypots in one package! (dhcp, dns, elastic, ftp, http proxy, https proxy, http… |
| [d78ui98/APKDeepLens](https://github.com/d78ui98/APKDeepLens) | mobile-security | Python | `MIT` | 1021 | 2026-12-01 |  | Android security insights in full spectrum. |
| [zinja-coder/jadx-mcp-server](https://github.com/zinja-coder/jadx-mcp-server) | mobile-security | Python | `Apache-2.0` | 865 | 2026-10-19 |  | MCP server for JADX-AI Plugin |
| [martian56/redcell](https://github.com/martian56/redcell) | mobile-security | Python | `MIT` | 505 | 2026-12-03 |  | AI red-team platform. Autonomous LLM agents run a penetration test end to end inside a Kali co… |
| [TheQmaks/phantom-frida](https://github.com/TheQmaks/phantom-frida) | mobile-security | Python | `MIT` | 410 | 2026-11-29 |  | Build anti-detection Frida server from source. ~90 patches covering 16 detection vectors, week… |
| [f3rb123/kill_flutter](https://github.com/f3rb123/kill_flutter) | mobile-security | Python | `MIT` | 327 | 2026-09-30 |  | Flutter SSL Pinning Bypass Tool for Android & iOS — works on any Flutter version without patte… |
| [mpast/mobileAudit](https://github.com/mpast/mobileAudit) | mobile-security | Python | `GPL-3.0` | 230 | 2026-11-14 |  | Django application that performs SAST and Malware Analysis for Android APKs |
| [f3rb123/beetle](https://github.com/f3rb123/beetle) | mobile-security | Python | `Apache-2.0` | 190 | 2026-07-21 |  | Modern offline-first Application Security Intelligence Platform for Android, iOS, Flutter and … |
| [Fausto-404/ai-mobile-reverse-skills](https://github.com/Fausto-404/ai-mobile-reverse-skills) | mobile-security | Python | `MIT` | 179 | 2026-08-14 |  | 面向移动安全分析场景的 6 阶段总控 Skill。用于统一调度 APK 静态侦察、流量与代码对齐、SO/JNI 深度分析、加密与漏洞综合分析、验证设计与报告交付流程。支持 JADX MCP… |
| [lautarovculic/frida-ipa-extract](https://github.com/lautarovculic/frida-ipa-extract) | mobile-security | Python | `WTFPL` | 132 | 2026-03-20 |  | Robust Frida-based tool to dump decrypted iOS apps as .ipa from a jailbroken device supports A… |
| [x011/smtp-tunnel-proxy](https://github.com/x011/smtp-tunnel-proxy) | network-security | Python | `GPL-3.0` | 1804 | 2026-01-07 |  | A high-speed covert tunnel that disguises TCP traffic as SMTP email communication to bypass De… |
| [SECFORCE/sparta](https://github.com/SECFORCE/sparta) | network-security | Python | `GPL-3.0` | 1670 | 2021-06-02 | stale >4y | Network Infrastructure Penetration Testing Tool |
| [jonluca/anubis](https://github.com/jonluca/anubis) | network-security | Python | `MIT` | 1384 | 2026-10-26 |  | Subdomain enumeration tool |
| [nfstream/nfstream](https://github.com/nfstream/nfstream) | network-security | Python | `LGPL-3.0` | 1224 | 2026-09-14 |  | NFStream: a Flexible Network Data Analysis Framework. |
| [EONRaider/violent-python3](https://github.com/EONRaider/violent-python3) | network-security | Python | `none` | 1056 | 2026-11-26 | no license | Source code for the book "Violent Python" by TJ O'Connor. The code has been fully converted to… |
| [aixisstudio/Wiretap](https://github.com/aixisstudio/Wiretap) | network-security | Python | `AGPL-3.0` | 950 | 2026-12-02 |  | The firewall that knows whether YOU were there when data left. Presence-correlated exfiltratio… |
| [dedsec1121fk/DedSec](https://github.com/dedsec1121fk/DedSec) | network-security | Python | `MIT` | 930 | 2026-11-29 |  | Official repository of the DedSec Project. |
| [stratosphereips/StratosphereLinuxIPS](https://github.com/stratosphereips/StratosphereLinuxIPS) | network-security | Python | `GPL-2.0` | 912 | 2026-12-02 |  | Slips, a free software behavioral Python intrusion prevention system (IDS/IPS) that uses machi… |
| [caster0x00/Above](https://github.com/caster0x00/Above) | network-security | Python | `Apache-2.0` | 882 | 2026-01-02 |  | Network Security Sniffer |
| [vaguileradiaz/tinfoleak](https://github.com/vaguileradiaz/tinfoleak) | osint | Python | `CC-BY-SA-4.0` | 1990 | 2019-02-06 | stale >4y | The most complete open-source tool for Twitter intelligence analysis |
| [initstring/linkedin2username](https://github.com/initstring/linkedin2username) | osint | Python | `MIT` | 1924 | 2026-05-20 |  | OSINT Tool: Generate username lists for companies on LinkedIn |
| [fsociety-team/fsociety](https://github.com/fsociety-team/fsociety) | osint | Python | `MIT` | 1891 | 2026-11-16 |  | A Modular Penetration Testing Framework |
| [iojw/socialscan](https://github.com/iojw/socialscan) | osint | Python | `MPL-2.0` | 1877 | 2026-10-28 |  | Python library for accurately querying username and email usage on online platforms |
| [0xInfection/TIDoS-Framework](https://github.com/0xInfection/TIDoS-Framework) | osint | Python | `GPL-3.0` | 1871 | 2026-11-29 |  | The Offensive Manual Web Application Penetration Testing Framework. |
| [KatrielMoses/MailAccess](https://github.com/KatrielMoses/MailAccess) | osint | Python | `MIT` | 1865 | 2026-12-02 |  | Free email OSINT tool, 5000+ platforms, identity clustering, breach detection. No API keys req… |
| [megadose/OnionSearch](https://github.com/megadose/OnionSearch) | osint | Python | `GPL-3.0` | 1863 | 2024-08-08 | stale >2y | OnionSearch is a script that scrapes urls on different .onion search engines.  |
| [1N3/BlackWidow](https://github.com/1N3/BlackWidow) | osint | Python | `NOASSERTION` | 1845 | 2026-04-17 | license unclear | A Python based web application scanner to gather OSINT and fuzz for OWASP vulnerabilities on a… |
| [josh0xA/darkdump](https://github.com/josh0xA/darkdump) | osint | Python | `MIT` | 1833 | 2026-04-08 |  | Open Source Intelligence Interface for Deep Web Scraping |
| [x0rz/phishing_catcher](https://github.com/x0rz/phishing_catcher) | osint | Python | `GPL-3.0` | 1832 | 2024-08-13 | stale >2y | Phishing catcher using Certstream |
| [wgpsec/AboutSecurity](https://github.com/wgpsec/AboutSecurity) | pentesting | Python | `none` | 1982 | 2026-10-24 | no license | Everything for pentest. / 渗透测试知识库，以 AI Agent 可执行的格式沉淀安全方法论。 |
| [GrrrDog/weird_proxies](https://github.com/GrrrDog/weird_proxies) | pentesting | Python | `none` | 1891 | 2023-11-04 | no license, stale >2y | Reverse proxies cheatsheet |
| [sleventyeleven/linuxprivchecker](https://github.com/sleventyeleven/linuxprivchecker) | pentesting | Python | `MIT` | 1877 | 2022-01-31 | stale >4y | linuxprivchecker.py -- a Linux Privilege Escalation Check Script |
| [0xSteph/pentest-ai](https://github.com/0xSteph/pentest-ai) | pentesting | Python | `MIT` | 1870 | 2026-11-16 |  | Open-source AI pentester that proves every finding. Machine oracles re-run each exploit; verif… |
| [vulnersCom/getsploit](https://github.com/vulnersCom/getsploit) | pentesting | Python | `MIT` | 1839 | 2026-10-26 |  | Search and download public exploits from the Vulners database — online, or fully offline from … |
| [PabloLec/RecoverPy](https://github.com/PabloLec/RecoverPy) | pentesting | Python | `GPL-3.0` | 1802 | 2026-08-03 |  | Interactively find and recover deleted or :point_right: overwritten :point_left: files from yo… |
| [Inverx/Reverse-Archive](https://github.com/Inverx/Reverse-Archive) | protocol-analysis | Python | `MIT` | 336 | 2026-11-25 |  | Android 逆向工程资料归档(目前归档应用：闪动校园，运动世界)，动静态逆向分析与网络协议研究资料。 |
| [HackingLZ/maps_scanner](https://github.com/HackingLZ/maps_scanner) | protocol-analysis | Python | `none` | 96 | 2026-02-19 | no license | MAPS cloud scanner and response parser for Microsoft Defender research. |
| [HalilDeniz/ICMPWatch](https://github.com/HalilDeniz/ICMPWatch) | protocol-analysis | Python | `MIT` | 60 | 2024-10-15 | stale >2y | ICMPWatch: ICMP Packet Sniffer |
| [woodenphone/lego_dimensions_protocol](https://github.com/woodenphone/lego_dimensions_protocol) | protocol-analysis | Python | `none` | 34 | 2019-09-18 | no license, stale >4y | Analysis and basic wrapper library for the Lego Dimensions "Gateway" peripheral |
| [deadboy18/Ocrustar-USB-IR](https://github.com/deadboy18/Ocrustar-USB-IR) | protocol-analysis | Python | `MIT` | 33 | 2026-11-11 |  | Reverse-engineered protocol and open-source Python driver for the Ocrustar / ElkSmart USB IR b… |
| [JustVugg/Wiredigg](https://github.com/JustVugg/Wiredigg) | protocol-analysis | Python | `MIT` | 31 | 2025-11-13 |  | Wiredigg is a comprehensive network analysis tool with advanced security features designed for… |
| [Manas-5461X/DPI_Engine](https://github.com/Manas-5461X/DPI_Engine) | protocol-analysis | Python | `MIT` | 31 | 2026-10-28 |  | Deep Packet Inspection (DPI) is a technology used to examine the contents of network packets a… |
| [rooterkyberian/syma](https://github.com/rooterkyberian/syma) | protocol-analysis | Python | `MIT` | 15 | 2026-11-22 |  | Syma X22W hacking |
| [mziqudhd92/honeypot-auditor](https://github.com/mziqudhd92/honeypot-auditor) | protocol-analysis | Python | `MIT` | 10 | 2026-11-22 |  | Does This Look Like An Honeypot? (DTLLAH) Multi-protocol CLI that fingerprints whether a targe… |
| [mahumadad/ubox-p4p](https://github.com/mahumadad/ubox-p4p) | protocol-analysis | Python | `NOASSERTION` | 8 | 2026-07-22 | license unclear | Full reverse engineering of the UBox/UBIA smart-camera P4P protocol: custom block cipher, KCP+… |
| [DataDog/guarddog](https://github.com/DataDog/guarddog) | python-security | Python | `Apache-2.0` | 1280 | 2026-12-01 |  | :snake: :mag: GuardDog is a CLI tool to Identify malicious PyPI and npm packages |
| [duriantaco/skylos](https://github.com/duriantaco/skylos) | python-security | Python | `Apache-2.0` | 960 | 2026-12-03 |  | Open source local-first PR scanner that finds dead code, security bugs, secrets, quality regre… |
| [jassics/python-for-cybersecurity](https://github.com/jassics/python-for-cybersecurity) | python-security | Python | `MIT` | 414 | 2026-11-25 |  | Python for cybersecurity with the basic concepts, easy to understand code examples, lab exerci… |
| [RobustaStudio/semsec](https://github.com/RobustaStudio/semsec) | python-security | Python | `MIT` | 183 | 2026-11-25 |  | High-precision Semgrep security rules — 146 taint-tracking and secret detection rules for Pyth… |
| [s4dhulabs/vimana-framework](https://github.com/s4dhulabs/vimana-framework) | python-security | Python | `GPL-3.0` | 67 | 2026-10-24 |  | Vimana is a modular security framework for auditing Python APIs and Web applications. The plug… |
| [nocomplexity/codeaudit](https://github.com/nocomplexity/codeaudit) | python-security | Python | `GPL-3.0` | 46 | 2026-12-02 |  | Codeaudit - Modern Python source code security analyzer based on distrust. |
| [therealilyas/pentest-toolkit](https://github.com/therealilyas/pentest-toolkit) | python-security | Python | `MIT` | 43 | 2026-11-29 |  | GitHub - therealilyas/pentest-toolkit: PentestKit — Advanced penetration testing toolkit in Py… |
| [password123456/linux-security-audit](https://github.com/password123456/linux-security-audit) | python-security | Python | `GPL-3.0` | 31 | 2025-05-10 |  | Linux Security Audit Tool |
| [ceodaniyal/Backdoor](https://github.com/ceodaniyal/Backdoor) | python-security | Python | `none` | 28 | 2025-05-21 | no license | A Python-based backdoor and server communication tool for ethical hacking and reverse shell pr… |
| [MottaSec/MottaHunter](https://github.com/MottaSec/MottaHunter) | python-security | Python | `NOASSERTION` | 17 | 2025-05-13 | license unclear | MottaHunter: Advanced email reconnaissance tool for security professionals. Hunt emails across… |
| [BishopFox/GitGot](https://github.com/BishopFox/GitGot) | reconnaissance | Python | `LGPL-3.0` | 1578 | 2024-03-07 | stale >2y | Semi-automated, feedback-driven tool to rapidly search through troves of public data on GitHub… |
| [twelvesec/gasmask](https://github.com/twelvesec/gasmask) | reconnaissance | Python | `GPL-3.0` | 1527 | 2021-06-11 | stale >4y | Information gathering tool - OSINT |
| [superhedgy/AttackSurfaceMapper](https://github.com/superhedgy/AttackSurfaceMapper) | reconnaissance | Python | `GPL-3.0` | 1414 | 2024-04-08 | stale >2y | AttackSurfaceMapper is a tool that aims to automate the reconnaissance process. |
| [uphiago/recon-skills](https://github.com/uphiago/recon-skills) | reconnaissance | Python | `MIT` | 1414 | 2026-11-07 |  | Recon & pentest skill pack. CORS, XSS, SQLi, SSRF, RCE, WordPress, MCP, cloud, subdomain takeo… |
| [freelabz/secator](https://github.com/freelabz/secator) | reconnaissance | Python | `NOASSERTION` | 1346 | 2026-12-03 | license unclear | secator - the pentester's swiss knife |
| [devanshbatham/FavFreak](https://github.com/devanshbatham/FavFreak) | reconnaissance | Python | `MIT` | 1323 | 2023-08-29 | stale >2y | Making Favicon.ico based Recon Great again !  |
| [keystone-engine/keypatch](https://github.com/keystone-engine/keypatch) | reverse-engineering | Python | `GPL-2.0` | 1890 | 2024-09-06 | stale >2y | Multi-architecture assembler for IDA Pro. Powered by Keystone Engine. |
| [marin-m/vmlinux-to-elf](https://github.com/marin-m/vmlinux-to-elf) | reverse-engineering | Python | `GPL-3.0` | 1857 | 2026-11-11 |  | A tool to recover a fully analyzable .ELF from a raw kernel, through extracting the kernel sym… |
| [marin-m/pbtk](https://github.com/marin-m/pbtk) | reverse-engineering | Python | `GPL-3.0` | 1705 | 2026-11-27 |  | A toolset for reverse engineering and fuzzing Protobuf-based apps |
| [alexgaoth/awesome-reverse-engineered](https://github.com/alexgaoth/awesome-reverse-engineered) | reverse-engineering | Python | `MIT` | 1699 | 2026-12-02 |  | Don't reverse engineer it twice. 17,000+ open-source tools built by reverse engineering closed… |
| [gaasedelen/tenet](https://github.com/gaasedelen/tenet) | reverse-engineering | Python | `MIT` | 1552 | 2023-10-23 | stale >2y | A Trace Explorer for Reverse Engineers |
| [AsuharietYgvar/AppleNeuralHash2ONNX](https://github.com/AsuharietYgvar/AppleNeuralHash2ONNX) | reverse-engineering | Python | `Apache-2.0` | 1532 | 2021-08-21 | stale >4y | Convert Apple NeuralHash model for CSAM Detection to ONNX. |
| [NotPrab/.NET-Obfuscator](https://github.com/NotPrab/.NET-Obfuscator) | reverse-engineering | Python | `MIT` | 1503 | 2025-02-01 |  | Lists of .NET Obfuscator (Free, Freemium, Paid and Open Source ) |
| [Python-roborock/local_roborock_server](https://github.com/Python-roborock/local_roborock_server) | reverse-engineering | Python | `MIT` | 1478 | 2026-11-29 |  | Local HTTPS and MQTT cloud emulator for Roborock vacuums without rooting or hardware modificat… |
| [programa-stic/barf-project](https://github.com/programa-stic/barf-project) | reverse-engineering | Python | `BSD-2-Clause` | 1455 | 2019-11-24 | stale >4y | BARF : A multiplatform open source Binary Analysis and Reverse engineering Framework |
| [berylliumsec/nebula](https://github.com/berylliumsec/nebula) | security-research | Python | `BSD-2-Clause` | 1177 | 2026-12-02 |  | Cybersecurity Harness |
| [disclose/diodb](https://github.com/disclose/diodb) | security-research | Python | `CC0-1.0` | 1085 | 2026-11-09 |  | Open-source vulnerability disclosure and bug bounty program database |
| [irsdl/webhacklist](https://github.com/irsdl/webhacklist) | security-research | Python | `MIT` | 929 | 2026-11-30 |  | Independent web hacking research archive: official Top 10 nominees and winners since 2006, plu… |
| [JLospinoso/gargoyle](https://github.com/JLospinoso/gargoyle) | security-research | Python | `AGPL-3.0` | 917 | 2026-05-15 |  | Historical Windows temporal memory-state research artifact for studying time-bound memory obse… |
| [RhinoSecurityLabs/CVEs](https://github.com/RhinoSecurityLabs/CVEs) | security-research | Python | `BSD-3-Clause` | 913 | 2026-09-14 |  | Proof-of-Concept exploits for CVEs found by the team at Rhino Security Labs |
| [makalin/KeyForge3D](https://github.com/makalin/KeyForge3D) | security-research | Python | `MIT` | 884 | 2025-04-04 |  | KeyForge3D is an app that turns a photo of a key into a 3D-printable STL file. Ideal for locks… |
| [BishopFox/h2csmuggler](https://github.com/BishopFox/h2csmuggler) | security-research | Python | `MIT` | 822 | 2022-05-10 | stale >4y | HTTP Request Smuggling over HTTP/2 Cleartext (h2c) |
| [transilienceai/communitytools](https://github.com/transilienceai/communitytools) | security-research | Python | `MIT` | 641 | 2026-07-29 |  | Open-source Claude Code skills, agents, and slash commands for AI-powered penetration testing,… |
| [mukul975/cve-mcp-server](https://github.com/mukul975/cve-mcp-server) | threat-intelligence | Python | `Apache-2.0` | 1801 | 2026-10-01 |  | Production-grade MCP server giving Claude 27 security intelligence tools across 21 APIs — CVE … |
| [AmnestyTech/investigations](https://github.com/AmnestyTech/investigations) | threat-intelligence | Python | `none` | 1738 | 2024-12-16 | no license | Indicators of Compromise from Amnesty International's cyber investigations |
| [0xMarcio/pocindex](https://github.com/0xMarcio/pocindex) | threat-intelligence | Python | `MIT` | 1597 | 2026-12-03 |  | Search public CVE proof-of-concept exploits from GitHub, Nuclei, ExploitDB, Metasploit and Vul… |
| [thalesgroup-cert/Watcher](https://github.com/thalesgroup-cert/Watcher) | threat-intelligence | Python | `AGPL-3.0` | 1461 | 2026-12-03 |  | Watcher - Open Source AI-powered Cyber Threat Intelligence & Hunting Platform. Developed with … |
| [interplains/zero-breach](https://github.com/interplains/zero-breach) | threat-intelligence | Python | `Apache-2.0` | 1327 | 2026-10-20 |  | Zero Breach — local, read-only scanner that checks a computer for indicators of the AdFection … |
| [Te-k/harpoon](https://github.com/Te-k/harpoon) | threat-intelligence | Python | `GPL-3.0` | 1304 | 2026-11-24 |  | CLI tool for open source and threat intelligence |
| [mrwadams/attackgen](https://github.com/mrwadams/attackgen) | threat-intelligence | Python | `GPL-3.0` | 1280 | 2026-12-02 |  | AttackGen is a cybersecurity incident response testing tool that leverages the power of large … |
| [ikow/php2shell-poc](https://github.com/ikow/php2shell-poc) | vulnerability-research | Python | `MIT` | 1997 | 2026-10-28 |  | CVE-2026-109618/109619 — 5 RCE chains + detection rules (Suricata, Sigma, ModSecurity). PHP se… |
| [larlarua/AutoCVE](https://github.com/larlarua/AutoCVE) | vulnerability-research | Python | `AGPL-3.0` | 1250 | 2026-10-01 |  | Agent-driven automated CVE discovery platform for source code auditing, vulnerability verifica… |
| [clearbluejar/ghidriff](https://github.com/clearbluejar/ghidriff) | vulnerability-research | Python | `GPL-3.0` | 829 | 2026-11-29 |  | Python Command-Line Ghidra Binary Diffing Engine |
| [416rehman/DeepZero](https://github.com/416rehman/DeepZero) | vulnerability-research | Python | `MIT` | 785 | 2026-11-26 |  | Find zero-days while you sleep. DeepZero is an automated vulnerability research framework that… |
| [insightglacier/Shiro_exploit](https://github.com/insightglacier/Shiro_exploit) | vulnerability-research | Python | `none` | 585 | 2020-01-29 | no license, stale >4y | Apache Shiro 反序列化漏洞检测与利用工具 |
| [foundryzero/llef](https://github.com/foundryzero/llef) | vulnerability-research | Python | `MIT` | 492 | 2026-09-14 |  | LLEF is a plugin for LLDB to make it more useful for RE and VR |
| [pwnfuzz/diffrays](https://github.com/pwnfuzz/diffrays) | vulnerability-research | Python | `MIT` | 351 | 2025-12-02 |  | DiffRays is a research-oriented tool for binary patch diffing, designed to aid in vulnerabilit… |
| [devploit/php2shell](https://github.com/devploit/php2shell) | vulnerability-research | Python | `MIT` | 305 | 2026-10-30 |  | CVE-2026-109618 / CVE-2026-109619 pre-auth RCE in PHP session.upload_progress (mod_php): versi… |
| [InfamousSYN/rogue](https://github.com/InfamousSYN/rogue) | wireless-security | Python | `GPL-3.0` | 307 | 2026-08-09 |  | An extensible toolkit providing penetration testers an easy-to-use platform to deploy Access P… |
| [xfox64x/pwnagotchi_plugins](https://github.com/xfox64x/pwnagotchi_plugins) | wireless-security | Python | `GPL-3.0` | 154 | 2020-10-01 | stale >4y | Pwnagotchi Plugins and Things for Mayhem and Profit |
| [LxveAce/cyber-controller](https://github.com/LxveAce/cyber-controller) | wireless-security | Python | `MIT` | 105 | 2026-12-03 |  | The all-in-one security hardware controller for cyberdecks & field deployments — flash, contro… |
| [trmxvibs/wifi-audit-tool](https://github.com/trmxvibs/wifi-audit-tool) | wireless-security | Python | `GPL-3.0` | 94 | 2026-08-16 |  | A user-friendly command-line toolkit for WiFi network scanning, handshake capture, and vulnera… |
| [sgxgsx/mapAccountHijack](https://github.com/sgxgsx/mapAccountHijack) | wireless-security | Python | `none` | 93 | 2025-02-01 | no license | mapAccountHijack is a tool designed to carry out a MAP Account hijack attack, which exploits t… |
| [rtulke/AirJack](https://github.com/rtulke/AirJack) | wireless-security | Python | `MIT` | 90 | 2026-11-21 |  | A macOS Wi-Fi security testing tool for analyzing WPA/WPA2 network security. |
| [momenbasel/AutoWIFI](https://github.com/momenbasel/AutoWIFI) | wireless-security | Python | `GPL-3.0` | 81 | 2026-10-24 |  | Wireless penetration testing framework. Automates WPA/WPA2/WEP/WPS attacks - recon to exploita… |
| [Debajyoti0-0/AirHunt](https://github.com/Debajyoti0-0/AirHunt) | wireless-security | Python | `GPL-3.0` | 76 | 2023-07-25 | stale >2y | AirHunt is a versatile and user-friendly wireless network hacking toolkit designed for securit… |
| [martian56/venx](https://github.com/martian56/venx) | wireless-security | Python | `GPL-3.0` | 63 | 2024-05-21 | stale >2y | Wifi cracking, pentesting tool. Pre-connection and Post-connection attacks. Capturing handshak… |
| [flatmarstheory/Wi-Fi-Intrusion-Detection-System](https://github.com/flatmarstheory/Wi-Fi-Intrusion-Detection-System) | wireless-security | Python | `Unlicense` | 49 | 2026-02-20 |  | Raspberry Pi Pico W based Wi-Fi Intrusion Detection System (WIDS) |

## Failed seed URLs and resolutions

These URLs returned 404 or redirected elsewhere. Candidates below are real GitHub search results, but only the `corrected` entries in the seed table above were API-verified as replacements.

| Requested | Result | Candidate(s) |
|---|---|---|
| `OffensivePython/awesome-offensive-python` | gh: Not Found (HTTP 404) | — |
| `naim94a/pcap` | gh: Not Found (HTTP 404) | [emanuele-f/PCAPdroid](https://github.com/emanuele-f/PCAPdroid) `GPL-3.0`; [caesar0301/awesome-pcaptools](https://github.com/caesar0301/awesome-pcaptools) `CC0-1.0`; [seladb/PcapPlusPlus](https://github.com/seladb/PcapPlusPlus) `Unlicense` |
| `byt3bl33d3r/Interlace` | gh: Not Found (HTTP 404) | [codingo/Interlace](https://github.com/codingo/Interlace) `GPL-3.0`; [argoproj-labs/argocd-interlace](https://github.com/argoproj-labs/argocd-interlace) `Apache-2.0`; [nalinimsingh/interlacer](https://github.com/nalinimsingh/interlacer) `MIT` |
| `objectionary/objection` | gh: Not Found (HTTP 404) | [sensepost/objection](https://github.com/sensepost/objection) `GPL-3.0`; [Vincit/objection.js](https://github.com/Vincit/objection.js) `MIT`; [atomicobject/objection](https://github.com/atomicobject/objection) `MIT` |
| `CAPESandbox/CAPE` | gh: Not Found (HTTP 404) | [kevoreilly/CAPEv2](https://github.com/kevoreilly/CAPEv2) `NOASSERTION`; [minad/cape](https://github.com/minad/cape) `GPL-3.0`; [ctxis/CAPE](https://github.com/ctxis/CAPE) `None` |
| `intezer/ThreatIntel` | gh: Not Found (HTTP 404) | [vxunderground/ThreatIntelligenceDiscordBot](https://github.com/vxunderground/ThreatIntelligenceDiscordBot) `MIT`; [getCUJO/ThreatIntel](https://github.com/getCUJO/ThreatIntel) `BSD-3-Clause-Clear`; [mthcht/ThreatIntel-Reports](https://github.com/mthcht/ThreatIntel-Reports) `None` |
| `pyWhat/pyWhat` | gh: Not Found (HTTP 404) | [bee-san/pyWhat](https://github.com/bee-san/pyWhat) `MIT`; [Ankit404butfound/PyWhatKit](https://github.com/Ankit404butfound/PyWhatKit) `MIT`; [shauryauppal/PyWhatsapp](https://github.com/shauryauppal/PyWhatsapp) `Apache-2.0` |
| `certego/Threat-Intelligence` | gh: Not Found (HTTP 404) | [hslatman/awesome-threat-intelligence](https://github.com/hslatman/awesome-threat-intelligence) `Apache-2.0`; [NewBee119/threat-intelligence](https://github.com/NewBee119/threat-intelligence) `None`; [vxunderground/ThreatIntelligenceDiscordBot](https://github.com/vxunderground/ThreatIntelligenceDiscordBot) `MIT` |
| `beautifulsoup/beautifulsoup4` | gh: Not Found (HTTP 404) | [wention/BeautifulSoup4](https://github.com/wention/BeautifulSoup4) `NOASSERTION`; [collegue1337/BeautifulSoup4](https://github.com/collegue1337/BeautifulSoup4) `None`; [meteopavel/BeautifulSoup4_PEP_Parser](https://github.com/meteopavel/BeautifulSoup4_PEP_Parser) `None` |
| `mitmproxy/h11` | gh: Not Found (HTTP 404) | [python-hyper/h11](https://github.com/python-hyper/h11) `MIT`; [ducdetronquito/h11](https://github.com/ducdetronquito/h11) `0BSD`; [maybleMyers/H1111](https://github.com/maybleMyers/H1111) `None` |

## Data provenance and limitations

- Metadata: GitHub REST API `GET /repos/{owner}/{repo}` and `GET /search/repositories`.
- Language and license are GitHub classifications; they are not a source-code audit.
- Stars are not a quality signal. Archived, stale, unlicensed, and copyleft projects are flagged, not rejected.
- Discovery is intentionally mid-tail (`stars:5..2000`) to surface lesser-known projects; it is not a complete census.
- No code was copied into mago-kit during this catalog pass.
