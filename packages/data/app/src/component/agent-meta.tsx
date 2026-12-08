/**
 * @file packages/data/app/src/component/agent-meta.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Link } from "@solidjs/meta"
import { Show } from "solid-js"
import { getRequestEvent } from "solid-js/web"
import { jsonUrl, markdownUrl } from "../lib/language"

/** JsonLd — documented for Open MAGO Kit API/type reference. */
export function JsonLd(props: { data: object }) {
  // Escape "<" so values from the catalog can never close the script element.
  return <script type="application/ld+json" innerHTML={JSON.stringify(props.data).replaceAll("<", "\\u003c")} />
}

/** FormatLinks — documented for Open MAGO Kit API/type reference. */
export function FormatLinks(props: { path: string; json?: boolean }) {
  return (
    <>
      <Link rel="alternate" type="text/markdown" href={markdownUrl(props.path)} />
      <Show when={props.json !== false}>
        <Link rel="alternate" type="application/json" href={jsonUrl(props.path)} />
      </Show>
    </>
  )
}

/** LastModified — documented for Open MAGO Kit API/type reference. */
export function LastModified(props: { value: string | null | undefined }) {
  const event = getRequestEvent()
  if (event && props.value) event.response.headers.set("Last-Modified", new Date(props.value).toUTCString())
  return null
}

/** breadcrumbList — documented for Open MAGO Kit API/type reference. */
export function breadcrumbList(items: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

/** openCodeOrganization — documented for Open MAGO Kit API/type reference. */
export const openCodeOrganization = { "@type": "Organization", name: "OpenCode", url: "https://opencode.ai" }
