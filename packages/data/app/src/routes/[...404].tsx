/**
 * @file packages/data/app/src/routes/[...404].tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Title } from "@solidjs/meta"
import { NotFoundMeta } from "../component/not-found-meta"
import { useLanguage } from "../context/language"

/** NotFound — documented for Open MAGO Kit API/type reference. */
export default function NotFound() {
  const language = useLanguage()
  return (
    <main data-page="stats">
      <Title>Page not found</Title>
      <NotFoundMeta />
      <div data-component="empty-state">
        <strong>Page not found</strong>
        <p>This data page doesn't exist.</p>
        <a href={language.route(import.meta.env.BASE_URL)}>Model data</a>
      </div>
    </main>
  )
}
