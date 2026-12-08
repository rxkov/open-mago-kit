/**
 * @file packages/tui/src/context/path-format.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { formatPath } from "../util/path-format"
import { useLocation } from "./location"
import { useTuiPaths } from "./runtime"

/** usePathFormatter — documented for Open MAGO Kit API/type reference. */
export function usePathFormatter() {
  const paths = useTuiPaths()
  const location = useLocation()
  return {
    path: () => location.current?.directory || paths.cwd,
    format: (input?: string) => formatPath(input, { base: location.current?.directory || paths.cwd, home: paths.home }),
  }
}
