# Spec: MAGO-KIT GUI Workbench

## Contexto
O `mago-kit` (Python) possui catálogo amplo de ferramentas de segurança (recon, web, osint, net, cloud, defense, intel, forensics, crypto, supplychain). O `open-mago-kit` já possui padrão nativo de evidência/painel (`packages/mago-kit` com websec/osint + tool-pane) e renderer nativo de tools no chat. Falta uma **interface GUI nativa** que permita descobrir, configurar e executar ferramentas MAGO com UX de nível produto.

## Problema
Usuários e agentes não têm uma superfície GUI unificada para operar o catálogo MAGO-KIT. Hoje a capacidade existe de forma fragmentada (CLI mental, contratos parciais), sem fluxo visual de descoberta → execução → achados → evidência.

## Objetivo
Entregar uma **GUI Workbench nativa** (não TUI, não CLI) para o MAGO-KIT, usando componentes existentes do design system e criando novos componentes quando necessário.

## Não objetivos
- Não implementar TUI/CLI.
- Não reimplementar scanners em TypeScript.
- Não expor execução destrutiva sem gating de escopo/risco.
- Não acoplar a UI a parsing de stdout bruto como contrato principal.

## Princípios de UI/UX (senior)
- **Clareza operacional:** o usuário sempre sabe alvo, ferramenta, modo (passive/active), estado e impacto.
- **Safe by default:** passive primeiro; active exige confirmação explícita e escopo visível.
- **Progressive disclosure:** resumo primeiro; detalhes técnicos (raw JSON, logs, evidência) sob demanda.
- **Scanability:** achados priorizados por severidade/confiança com tabela densa e legível.
- **Consistência:** reaproveitar tokens/componentes (`Card`, `Button`, `Icon`, `DockSurface`, `TextShimmer`, tipografia mono/labels).
- **Recuperação:** erros, vazio, cancelado e timeout com ação clara (retry, ajustar alvo, ver logs).
- **Acessibilidade:** navegação por teclado, foco visível, contraste, labels/aria, estados não dependem só de cor.

## Personas
- **Operador/AppSec:** roda checks rápidos e presets em alvos autorizados.
- **Analista OSINT/Recon:** explora catálogo, encadeia ferramentas, compara execuções.
- **Agente (assistido por GUI):** dispara runs e o humano acompanha/triage na mesma superfície.

## User stories
1. Como operador, quero buscar uma ferramenta por nome/domínio e entender risco/modo antes de rodar.
2. Como operador, quero informar alvo e executar com 1 clique, vendo status em tempo real.
3. Como analista, quero ver achados normalizados (severidade, título, tool, alvo, evidência) e abrir detalhes.
4. Como analista, quero filtrar por severidade/categoria/modo e exportar resultado.
5. Como operador, quero rodar presets (ex.: Web Baseline, Recon Baseline) sem configurar tool por tool.
6. Como revisor, quero inspecionar output bruto/JSON e histórico de execuções.
7. Como operador, quero bloqueio claro quando uma tool ativa exigir confirmação/escopo.

## Requisitos funcionais
- **RF1 Catálogo:** lista tools com nome, categoria, descrição, modo, inputs, risco, duração estimada.
- **RF2 Busca/filtro:** busca textual + filtro por domínio + filtro por modo (passive/active) + favoritos/recentes.
- **RF3 Configuração:** alvo, tool selecionada, flags/opções, preset; validação inline.
- **RF4 Execução:** estados `queued/running/completed/failed/cancelled/denied`; cancelar; re-run.
- **RF5 Achados:** tabela normalizada com severidade, confiança, título, tool, alvo, tempo; ordenação/filtro.
- **RF6 Detalhe:** drawer/painel com evidência, request_id/pane_id, raw JSON, output, ação copiar/exportar.
- **RF7 Histórico:** execuções recentes por alvo/sessão com diff/re-run.
- **RF8 Presets:** Web Baseline, Recon Baseline, OSINT Quick; composição visível.
- **RF9 Segurança:** badge de risco; confirmação para active; alvo/escopo visível; sem execução implícita.
- **RF10 Integração visual com chat:** card compacto de run (status/findings) com ação “Abrir no Workbench”.

## Requisitos não funcionais
- UI responsiva (desktop primeiro; degrada para layout empilhado).
- Virtualização/paginação para outputs/achados grandes.
- Renderização sem travar sessão (streaming incremental).
- Contrato tipado (TypeScript) para meta/run/finding.
- Estados de empty/loading/error/denied acessíveis.

## Modelo de informação (GUI)
```ts
type MagoMode = "passive" | "active"
type MagoRunState = "queued" | "running" | "completed" | "failed" | "cancelled" | "denied"
type MagoSeverity = "critical" | "high" | "medium" | "low" | "info"

type MagoToolMeta = {
  name: string
  label: string
  category: "recon" | "web" | "osint" | "net" | "cloud" | "defense" | "intel" | "forensics" | "crypto" | "supplychain"
  description: string
  mode: MagoMode
  risk: "low" | "medium" | "high"
  inputTypes: string[]
  estimatedDurationSec?: number
}

type MagoRun = {
  id: string
  tool: string
  target: string
  state: MagoRunState
  startedAt?: string
  durationMs?: number
  findingsCount: number
  error?: string
}

type MagoFinding = {
  id: string
  severity: MagoSeverity
  confidence?: number
  title: string
  tool: string
  target: string
  evidence?: string
  raw?: unknown
}
```

## Layout proposto
```text
+---------------------+---------------------------------------------------------------+----------------------+
| MAGO Catalogo       | Alvo [ https://alvo.com                         ] [Executar]  | Detalhe do achado    |
| [Buscar tool...]    | Tool: csp_audit  Modo: passive  Risco: low   [Preset v]       | HIGH  CSP ausente    |
| Dominio: Web        | [Flags/Opcoes] [Cancelar] [Re-run] [Exportar]                 | Evidencia / raw JSON |
| Modo: ( ) All       | ------------------------------------------------------------- | request_id pane_id   |
|       (x) Passive   | Findings | Output | JSON | Historico                          | Copiar / abrir link  |
|       ( ) Active    | SEV   TITULO                 TOOL        TARGET      ESTADO   |                      |
| Recentes/Favoritos  | HIGH  Missing CSP header...  csp_audit   alvo.com    done    |                      |
+---------------------+---------------------------------------------------------------+----------------------+
```

## Critérios de aceite
- [ ] Workbench renderiza catálogo, barra de execução, resultados e detalhe.
- [ ] Estados empty/loading/running/success/error/denied/cancelled cobertos em Storybook.
- [ ] Tool ativa mostra gating visual de confirmação/escopo.
- [ ] Achados filtráveis por severidade e busca.
- [ ] Componentes usam tokens/padrões visuais existentes e são responsivos.
- [ ] A11y básica: teclado, foco, labels, semântica de tabela/botões.
