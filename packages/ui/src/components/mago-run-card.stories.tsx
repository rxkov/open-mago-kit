import { MagoRunCard } from "./mago-run-card"

const docs = `### Overview
Card compacto para exibir execução do MAGO-KIT dentro do chat/agente.

Mostra tool, alvo, estado, duração e top achados, com ação para abrir o Workbench completo.

### Uso
Renderizar no tool renderer quando a tool for \`mago_run\` / presets MAGO.
`

export default {
  title: "MAGO/Run Card",
  id: "mago-run-card",
  component: MagoRunCard,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: { component: docs },
    },
  },
  args: {
    tool: "csp_audit",
    target: "https://app.exemplo.com",
    state: "completed",
    durationMs: 8420,
    findings: [
      { severity: "high", title: "Content-Security-Policy ausente" },
      { severity: "medium", title: "Cookie de sessão sem SameSite explícito" },
      { severity: "low", title: "Header X-Powered-By expõe tecnologia" },
    ],
  },
}

export const Completed = {}

export const Running = {
  args: {
    state: "running",
    durationMs: 4200,
    findings: [],
  },
}

export const Denied = {
  args: {
    tool: "nmap_top_ports",
    target: "10.0.0.5",
    state: "denied",
    durationMs: 120,
    findings: [],
    error: "Scope denied: alvo fora da allowlist. Confirme autorização e escopo para executar tools ativas.",
  },
}

export const Failed = {
  args: {
    tool: "subdomain_enum",
    target: "exemplo.com",
    state: "failed",
    durationMs: 15000,
    findings: [],
    error: "Timeout após 15s (resolver não respondeu).",
  },
}

export const NoFindings = {
  args: {
    tool: "dns_records",
    target: "exemplo.com",
    state: "completed",
    durationMs: 3210,
    findings: [],
  },
}
