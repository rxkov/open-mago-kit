/**
 * @file packages/data/app/src/component/locale-links.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { For } from "solid-js"
import { Link } from "@solidjs/meta"
import { LOCALES, localizedUrl, tag } from "../lib/language"
import { useLanguage } from "../context/language"

/** LocaleLinks — documented for Open MAGO Kit API/type reference. */
export function LocaleLinks(props: { path: string }) {
  const language = useLanguage()
  return (
    <>
      <Link rel="canonical" href={localizedUrl(language.locale(), props.path)} />
      <For each={LOCALES}>
        {(locale) => <Link rel="alternate" hreflang={tag(locale)} href={localizedUrl(locale, props.path)} />}
      </For>
      <Link rel="alternate" hreflang="x-default" href={localizedUrl("en", props.path)} />
    </>
  )
}
