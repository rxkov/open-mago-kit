/**
 * @file packages/ui/src/components/mago-workbench.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { MagoWorkbench, type MagoFinding, type MagoRun, type MagoToolMeta } from "./mago-workbench"

const tools: MagoToolMeta[] = [
  {
    name: "subdomain_enum",
    label: "Subdomain Enum",
    category: "recon",
    description: "Enumera subdomínios via CT, DNS e fontes passivas.",
    mode: "passive",
    risk: "low",
    inputTypes: ["domain"],
    estimatedDurationSec: 25,
  },
  {
    name: "dns_records",
    label: "DNS Records",
    category: "recon",
    description: "Coleta registros DNS (A, AAAA, MX, TXT, NS, CAA).",
    mode: "passive",
    risk: "low",
    inputTypes: ["domain"],
    estimatedDurationSec: 10,
  },
  {
    name: "csp_audit",
    label: "CSP Audit",
    category: "web",
    description: "Analisa Content-Security-Policy e aponta fraquezas comuns.",
    mode: "passive",
    risk: "low",
    inputTypes: ["url"],
    estimatedDurationSec: 8,
  },
  {
    name: "cors_audit",
    label: "CORS Audit",
    category: "web",
    description: "Testa configuração CORS para origens inseguras e credenciais.",
    mode: "active",
    risk: "medium",
    inputTypes: ["url"],
    estimatedDurationSec: 15,
  },
  {
    name: "js_secrets",
    label: "JS Secrets",
    category: "web",
    description: "Detecta segredos e endpoints expostos em bundles JS.",
    mode: "passive",
    risk: "low",
    inputTypes: ["url"],
    estimatedDurationSec: 20,
  },
  {
    name: "shodan_lookup",
    label: "Shodan Lookup",
    category: "osint",
    description: "Consulta exposição de hosts/serviços em fontes OSINT.",
    mode: "passive",
    risk: "low",
    inputTypes: ["ip", "domain"],
    estimatedDurationSec: 12,
  },
  {
    name: "nmap_top_ports",
    label: "Nmap Top Ports",
    category: "net",
    description: "Scan ativo de portas comuns com fingerprint de serviço.",
    mode: "active",
    risk: "high",
    inputTypes: ["ip", "domain"],
    estimatedDurationSec: 45,
  },
  {
    name: "cve_lookup",
    label: "CVE Lookup",
    category: "intel",
    description: "Normaliza CVEs e busca metadados em fontes de inteligência.",
    mode: "passive",
    risk: "low",
    inputTypes: ["cve", "product"],
    estimatedDurationSec: 6,
  },
  {
    name: "cloud_misconfig",
    label: "Cloud Misconfig",
    category: "cloud",
    description: "Verifica exposições comuns em buckets e storage público.",
    mode: "active",
    risk: "medium",
    inputTypes: ["domain", "keyword"],
    estimatedDurationSec: 30,
  },
]

const findings: MagoFinding[] = [
  {
    id: "f-1",
    severity: "high",
    confidence: 0.96,
    title: "Content-Security-Policy ausente",
    tool: "csp_audit",
    target: "https://app.exemplo.com",
    evidence: "HTTP/1.1 200 OK\ncontent-type: text/html; charset=utf-8\nx-frame-options: SAMEORIGIN\n\n<nenhum header Content-Security-Policy encontrado>",
    recommendation: "Definir CSP restritiva (default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none').",
    raw: { header: "content-security-policy", present: false, score: 8.2 },
  },
  {
    id: "f-2",
    severity: "medium",
    confidence: 0.88,
    title: "Cookie de sessão sem atributo SameSite explícito",
    tool: "cookie_audit",
    target: "https://app.exemplo.com",
    evidence: "set-cookie: session_id=abc123; Path=/; HttpOnly; Secure",
    recommendation: "Definir SameSite=Lax ou Strict conforme fluxo de autenticação.",
    raw: { cookie: "session_id", sameSite: null, secure: true, httpOnly: true },
  },
  {
    id: "f-3",
    severity: "low",
    confidence: 0.74,
    title: "Header X-Powered-By expõe tecnologia",
    tool: "headers_audit",
    target: "https://app.exemplo.com",
    evidence: "x-powered-by: Next.js",
    recommendation: "Remover header de fingerprint quando possível.",
    raw: { header: "x-powered-by", value: "Next.js" },
  },
  {
    id: "f-4",
    severity: "info",
    confidence: 0.99,
    title: "Robots.txt e sitemap.xml descobertos",
    tool: "robots_sitemap",
    target: "https://app.exemplo.com",
    evidence: "GET /robots.txt -> 200\nGET /sitemap.xml -> 200\nSitemap: https://app.exemplo.com/sitemap.xml",
    recommendation: "Revisar se caminhos listados não expõem áreas sensíveis.",
    raw: { robots: true, sitemap: true },
  },
]

const runs: MagoRun[] = [
  { id: "r-1", tool: "csp_audit", target: "https://app.exemplo.com", state: "completed", durationMs: 8420, findingsCount: 4 },
  { id: "r-2", tool: "dns_records", target: "exemplo.com", state: "completed", durationMs: 3210, findingsCount: 0 },
  { id: "r-3", tool: "cors_audit", target: "https://api.exemplo.com", state: "denied", durationMs: 120, findingsCount: 0, error: "Scope denied: target fora da allowlist." },
  { id: "r-4", tool: "subdomain_enum", target: "exemplo.com", state: "failed", durationMs: 15000, findingsCount: 0, error: "Timeout após 15s (resolver não respondeu)." },
]

const docs = `### Overview
MAGO Workbench é a GUI nativa para operar o catálogo do MAGO-KIT (recon/web/osint/net/cloud/...).

Foco em UX de operação segura:
- descoberta rápida de tool
- execução com contexto (alvo/modo/risco)
- triagem de achados
- detalhe com evidência e JSON

### Uso
Compor no app desktop/web como painel principal. No chat, usar card compacto com ação “Abrir no Workbench”.

### Estados cobertos
Empty, running, success, denied, failed, sem achados, catálogo filtrado.
`

export default {
  title: "MAGO/Workbench",
  id: "mago-workbench",
  component: MagoWorkbench,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: docs,
      },
    },
  },
  args: {
    tools,
    runs,
    findings,
    target: "https://app.exemplo.com",
    selectedTool: "csp_audit",
    selectedFindingId: "f-1",
    state: "completed",
    output:
      "[12:40:01] mago run csp_audit https://app.exemplo.com\n[12:40:02] fetching headers...\n[12:40:03] content-security-policy: missing\n[12:40:08] RESULT_JSON: 1 finding (high)\n[12:40:08] done in 8.42s",
  },
}

/** Default — documented for Open MAGO Kit API/type reference. */
export const Default = {}

/** Running — documented for Open MAGO Kit API/type reference. */
export const Running = {
  args: {
    state: "running",
    findings: [],
    runs: [{ id: "r-live", tool: "csp_audit", target: "https://app.exemplo.com", state: "running", durationMs: 4200, findingsCount: 0 }, ...runs],
    output: "[12:40:01] mago run csp_audit https://app.exemplo.com\n[12:40:02] fetching headers...\n[12:40:04] parsing policy directives...\n[12:40:05] awaiting response...",
  },
}

/** ActiveToolGated — documented for Open MAGO Kit API/type reference. */
export const ActiveToolGated = {
  args: {
    selectedTool: "nmap_top_ports",
    target: "10.0.0.5",
    state: "queued",
    findings: [],
    runs: [{ id: "r-pending", tool: "nmap_top_ports", target: "10.0.0.5", state: "queued", durationMs: 0, findingsCount: 0 }],
    output: "Ferramenta ativa selecionada. Aguardando confirmação de escopo/autorização.",
  },
}

/** Denied — documented for Open MAGO Kit API/type reference. */
export const Denied = {
  args: {
    selectedTool: "cors_audit",
    target: "https://api.exemplo.com",
    state: "denied",
    findings: [],
    runs: [runs[2], ...runs],
    output: "[policy] denied: target https://api.exemplo.com fora da allowlist do projeto.",
  },
}

/** Failed — documented for Open MAGO Kit API/type reference. */
export const Failed = {
  args: {
    selectedTool: "subdomain_enum",
    target: "exemplo.com",
    state: "failed",
    findings: [],
    runs: [runs[3], ...runs],
    output: "[error] Timeout após 15s (resolver não respondeu).\nSugestão: reduzir wordlist, aumentar timeout ou verificar DNS.",
  },
}

/** Empty — documented for Open MAGO Kit API/type reference. */
export const Empty = {
  args: {
    tools,
    runs: [],
    findings: [],
    target: "",
    selectedTool: "subdomain_enum",
    state: "queued",
    output: "",
  },
}

/** NoFindings — documented for Open MAGO Kit API/type reference. */
export const NoFindings = {
  args: {
    selectedTool: "dns_records",
    target: "exemplo.com",
    state: "completed",
    findings: [],
    runs: [{ id: "r-clean", tool: "dns_records", target: "exemplo.com", state: "completed", durationMs: 3210, findingsCount: 0 }, ...runs],
    output: "[12:10:01] mago run dns_records exemplo.com\n[12:10:04] A/AAAA/MX/TXT/NS/CAA coletados\n[12:10:04] nenhum achado de risco\n[12:10:04] done in 3.21s",
  },
}
