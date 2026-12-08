# Plan: MAGO-KIT GUI Workbench

## Abordagem
Construir a GUI em camadas de componentes reutilizáveis no `packages/ui` (design system) com stories co-localizadas, e compor a superfície Workbench com mocks tipados. A integração real de dados (bridge Python -> tool-pane) fica desacoplada por contrato.

## Fase 1 — Contrato de UI
- Definir tipos de UI (`MagoToolMeta`, `MagoRun`, `MagoFinding`, estados/modos/severidade).
- Definir fixtures realistas (catalogo, runs, findings, erros).

## Fase 2 — Componentes base (design system)
- `MagoCatalog`: busca, grupos por domínio, filtros de modo, seleção.
- `MagoRunBar`: alvo, tool selecionada, risco/modo, ação executar/cancelar.
- `MagoFindingsTable`: lista densa com severidade, filtro/ordenação, seleção.
- `MagoFindingDetail`: detalhe/evidência/raw JSON/ações.
- `MagoRunStatus`: estado, duração, contagem, erro.
- `MagoWorkbench`: composição 3 painéis + estados.

## Fase 3 — Storybook (co-localizado)
- Stories por componente com estados.
- Story composta `MagoWorkbench` com cenários: empty, running, success, denied, error, large results.
- Controles (`args/argTypes`) para severidade, modo, estado, volume.

## Fase 4 — Qualidade UX
- Revisão de hierarquia visual, espaçamento, tipografia, contraste.
- Estados de teclado/foco/hover.
- Responsividade (colapso para 1 coluna).
- Copy de erro/empty state acionável.

## Fase 5 — Handoff de integração (fora deste entregável)
- Ligar `MagoWorkbench` a store real/tool-pane.
- Conectar ações a `mago_list/describe/run`.
- Persistir histórico/evidência.

## Riscos e mitigação
- **Catálogo grande:** busca + agrupamento + lista virtualizável.
- **Output verboso:** tabs com progressive disclosure (Findings primeiro).
- **Ação perigosa:** confirmação explícita para active + badge de risco.
- **Divergência contrato:** tipos centrais compartilhados.

## Definition of Done (GUI)
- Componentes novos renderizam no stories/lab.
- Stories cobrem estados principais.
- Sem dependência de TUI/CLI.
- Spec/plan/tasks criados.
