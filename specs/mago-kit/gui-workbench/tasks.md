# Tasks: MAGO-KIT GUI Workbench

## T1 — Specs
- [x] Criar `spec.md` com objetivo, UX, requisitos e aceite.
- [x] Criar `plan.md` com fases e DoD.
- [x] Criar `tasks.md`.

## T2 — Tipos e fixtures
- [ ] Criar `mago-types.ts` com contratos de UI.
- [ ] Criar fixtures/mocks realistas (tools, runs, findings).

## T3 — Componentes UI
- [ ] `mago-catalog.tsx/css` — busca, filtros, grupos, seleção.
- [ ] `mago-run-bar.tsx/css` — alvo, modo/risco, executar/cancelar.
- [ ] `mago-findings.tsx/css` — tabela/lista de achados com filtro.
- [ ] `mago-finding-detail.tsx/css` — detalhe e evidência.
- [ ] `mago-run-status.tsx/css` — estado/duração/contagem/erro.
- [ ] `mago-workbench.tsx/css` — composição e layout responsivo.

## T4 — Storybook
- [ ] Story de catálogo (default, filtrado, active-only).
- [ ] Story de findings (mixed severities, empty).
- [ ] Story de detalhe (com evidência/raw JSON).
- [ ] Story de status (running/success/failed/denied/cancelled).
- [ ] Story de workbench composta (happy path + estados críticos).

## T5 — Qualidade
- [ ] Revisar acessibilidade básica (labels/foco/teclado).
- [ ] Revisar responsividade e overflow.
- [ ] Validar que stories carregam no app de stories.
- [ ] Ajustar tokens/classes para consistência visual MAGO.
