/**
 * @file packages/gui-plugins/src/open-mago-kit/interfaces.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export const magoSurfaceSlugs = [
  "design-system",
  "mt",
  "telemetry-wire",
  "sound",
  "storybook",
  "tutor",
  "audit-chain",
  "onboarding",
  "report",
  "ioc-graph",
  "scope",
  "personas",
  "ev-portfolio",
  "parallel-ops",
  "agents",
  "skills",
  "engagement",
  "corpus",
  "defense",
  "forensics",
  "reverse",
  "malware",
  "exploit",
  "palette",
  "sigils",
  "nvim-viewport",
  "osint-results",
  "osint-catalog",
  "osint-graph",
] as const

/** magoCliCommands — documented for Open MAGO Kit API/type reference. */
export const magoCliCommands = [
  "db",
  "evidence",
  "export",
  "hardening",
  "opencode",
  "go",
  "init",
  "config",
  "scope",
  "surface",
  "audit",
  "tool-pane",
  "node",
  "ask",
  "report",
  "graph",
  "arsenal",
  "h1",
  "ui",
  "complete",
  "plan",
  "do",
  "agent",
  "jobs",
  "parallel",
  "run",
  "recon",
  "doctor",
  "shell",
] as const

/** magoCockpitKeys — documented for Open MAGO Kit API/type reference. */
export const magoCockpitKeys = [
  "1",
  "2",
  "3",
  "4",
  "escape",
  "space",
  "j",
  "k",
  "z",
  "c",
  "o",
  "n",
  "x",
  "w",
  "t",
  "p",
  "u",
  "S",
  "colon",
  "f1",
  "f2",
  "f3",
  "f4",
  "f5",
  "f6",
  "f7",
  "f8",
  "f9",
  "f10",
  "f11",
  "f12",
  "question_mark",
  "e",
  "tab",
  "g",
  "i",
  "m",
  "b",
  "v",
  "a",
  "s",
  "q",
] as const

/** magoToolIds — documented for Open MAGO Kit API/type reference. */
export const magoToolIds = [
  "keylog",
  "hashdump",
  "pivot",
  "exfil-dns",
  "screen",
  "shodan-scan",
  "github-dork",
  "subdomain-enum",
  "paste-hunter",
  "cloud-recon",
  "js-secrets",
  "web-probe",
  "sqlmap-wrapper",
  "asn-pivot",
] as const

/** MagoSurfaceSlug — documented for Open MAGO Kit API/type reference. */
export type MagoSurfaceSlug = (typeof magoSurfaceSlugs)[number]

/** MagoCliCommand — documented for Open MAGO Kit API/type reference. */
export type MagoCliCommand = (typeof magoCliCommands)[number]

/** MagoCockpitKey — documented for Open MAGO Kit API/type reference. */
export type MagoCockpitKey = (typeof magoCockpitKeys)[number]

/** MagoToolId — documented for Open MAGO Kit API/type reference. */
export type MagoToolId = (typeof magoToolIds)[number]
