/**
 * @file packages/data/app/src/context/i18n.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createSimpleContext } from "@opencode/ui/context"
import { translate, type Key } from "../i18n"
import { useLanguage } from "./language"

/** export — documented for Open MAGO Kit API/type reference. */
export const { use: useI18n, provider: I18nProvider } = createSimpleContext({
  name: "StatsI18n",
  init: () => {
    const language = useLanguage()

    return {
      t(key: Key, params?: Record<string, string | number>) {
        return translate(language.locale(), key, params)
      },
    }
  },
})
