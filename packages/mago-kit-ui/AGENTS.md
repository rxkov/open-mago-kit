# AGENTS.md

## Workflow de desenvolvimento

- **Commit a cada iteração/batch.** Não acumular mudanças. Cada batch verificado deve ser commitado antes de seguir para o próximo.
- Stage apenas arquivos do batch atual (`git add <arquivos específicos>`). Nunca usar `git add -A` em worktree sujo.
- Não reverter mudanças pré-existentes não relacionadas.

## Validação por batch

1. `uv run pytest -q <testes do batch>` - testes direcionados devem passar.
2. `uv run python -m compileall <arquivos do batch> -q` - sem saída indica sucesso.
3. `PYTHONPATH=src uv run python -m mago.cli list | rg <nome>` - módulo descoberto no CLI quando aplicável.

## Absorção de capacidades

- Atualizar `research/capability-absorption-2026-12-03.md` em cada batch com status/evidência (`EXISTS/ADDED/PARTIAL/ADAPTER/PLANNED`).
- Preferir módulos nativos integrados aos padrões existentes: `ToolBase`/`ToolResult`, fetch/resolver/probe injetável, saída estruturada, checks ativos explícitos e bounded.
- Sem mocks/placeholders/substitutos de documentação para funcionalidade real.
