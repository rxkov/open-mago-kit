/**
 * @file packages/gui-plugins/src/pairing/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Plugin } from "@opencode/plugin/gui"
import en from "./i18n/en"
import pair from "./icons/pair.svg?raw"

export default Plugin.define({ icons: { pair }, i18n: { en } })
