/**
 * @file packages/tui/src/context/permission.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { useConfig } from "../config"
import { useArgs } from "./args"
import { createSimpleContext } from "./helper"

/** PermissionMode — documented for Open MAGO Kit API/type reference. */
export type PermissionMode = "prompt" | "autoaccept"

/** export — documented for Open MAGO Kit API/type reference. */
export const { use: usePermission, provider: PermissionProvider } = createSimpleContext({
  name: "Permission",
  init: () => {
    const args = useArgs()
    const config = useConfig()
    return {
      get mode(): PermissionMode {
        return args.auto ? "autoaccept" : config.data.session.permissions
      },
    }
  },
})
