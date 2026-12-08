/**
 * @file packages/data/app/src/entry-client.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// @refresh reload
import { mount, StartClient } from "@solidjs/start/client"

const root = document.getElementById("app")
if (!root) throw new Error("Root element #app not found")

mount(() => <StartClient />, root)
