/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/tool-pane-registration.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import definition from "../index"
import { ToolPane, ToolPaneIpc } from "../contract"

describe("open-mago-kit tool pane registration", () => {
  test("declares stores and GUI tokens", () => {
    expect(Object.values(definition.stores ?? {})).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ scope: "global" }),
        expect.objectContaining({ scope: "session" }),
      ]),
    )
    expect(ToolPane.kind).toBe("registry")
    expect(ToolPane.id).toBe("open-mago-kit.tool-pane")
    expect(ToolPaneIpc.kind).toBe("ipc")
    expect(ToolPaneIpc.id).toBe("open-mago-kit.tool-pane")
    expect(ToolPaneIpc.spec.methods.reload).toBeDefined()
    expect(ToolPaneIpc.spec.state).toBeDefined()
  })
})
