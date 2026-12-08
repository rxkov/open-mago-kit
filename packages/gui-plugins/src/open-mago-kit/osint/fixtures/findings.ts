/**
 * @file packages/gui-plugins/src/open-mago-kit/osint/fixtures/findings.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { OsintFinding } from "../types"

/** osintFindings — documented for Open MAGO Kit API/type reference. */
export const osintFindings: readonly OsintFinding[] = [
  { id: "FND-001", severity: "critical", title: "Credenciais expostas em leak público", category: "breach", module: "osint_leak_scanner", source: "mago-intel", target: "mago.team", evidence: "3 matches em paste index; token redacted: [REDACTED]", redacted: true, occurredAt: "2026-05-15T09:12:00Z", pivots: ["email_osint", "hibp_breach"] },
  { id: "FND-002", severity: "high", title: "Subdomínio com CNAME dangling", category: "domain", module: "subdomain_takeover", source: "mago-intel", target: "staging.mago.team", evidence: "CNAME -> abandoned-service.example", redacted: false, occurredAt: "2026-05-15T09:18:00Z", pivots: ["dns_deep", "httpx_probe"] },
  { id: "FND-003", severity: "high", title: "Bucket cloud com listagem pública", category: "cloud", module: "cloud_misconfig", source: "mago-intel", target: "assets.mago.team", evidence: "S3 listing enabled; sample object names redacted", redacted: true, occurredAt: "2026-05-15T09:25:00Z", pivots: ["surface_enrich"] },
  { id: "FND-004", severity: "medium", title: "Header de segurança ausente", category: "web", module: "header_audit", source: "mago-intel", target: "https://mago.team", evidence: "Missing Content-Security-Policy, Strict-Transport-Security", redacted: false, occurredAt: "2026-05-15T09:04:00Z", pivots: ["tls_probe"] },
  { id: "FND-005", severity: "medium", title: "E-mail encontrado em breach histórico", category: "breach", module: "hibp_breach", source: "spy", target: "security@mago.team", evidence: "2 breaches; passwords not exposed in response", redacted: true, occurredAt: "2026-05-15T09:14:00Z", pivots: ["email_osint", "person_recon"] },
  { id: "FND-006", severity: "low", title: "Tecnologia exposta por banner", category: "web", module: "httpx_probe", source: "spy", target: "https://api.mago.team", evidence: "Server: nginx; X-Powered-By removed", redacted: false, occurredAt: "2026-05-15T09:20:00Z", pivots: ["nvd_cve_lookup"] },
  { id: "FND-007", severity: "info", title: "Novo subdomínio observado em CT", category: "domain", module: "cert_transparency", source: "spy", target: "dev.mago.team", evidence: "SAN entry seen in crt.sh log", redacted: false, occurredAt: "2026-05-15T08:58:00Z", pivots: ["subdomain_enum", "dns_deep"] },
  { id: "FND-008", severity: "critical", title: "IOC malicioso associado ao IP", category: "threat", module: "threat_intel", source: "spy", target: "203.0.113.10", evidence: "ThreatFox hit; malware family [REDACTED]", redacted: true, occurredAt: "2026-05-15T09:32:00Z", pivots: ["ip_osint", "malware_sandbox"] },
  { id: "FND-009", severity: "medium", title: "Pegada digital expõe perfis correlacionados", category: "footprint", module: "digital_footprint", source: "spy", target: "security@mago.team", evidence: "6 public profiles, 2 usernames reused, 1 leaked handle [REDACTED]", redacted: true, occurredAt: "2026-05-15T09:36:00Z", pivots: ["username_hunt", "social_media_osint", "hibp_breach"] },
  { id: "FND-010", severity: "low", title: "Imagem reutilizada em perfis públicos", category: "media", module: "reverse_image_search", source: "mago-intel", target: "https://mago.team/avatar.png", evidence: "3 matches in public profiles; no sensitive EXIF", redacted: false, occurredAt: "2026-05-15T09:39:00Z", pivots: ["exif_gps_extractor", "people_search"] },
]
