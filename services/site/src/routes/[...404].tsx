/**
 * @file services/site/src/routes/[...404].tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { NotFoundPage } from "~/component/site/arcade3d/not-found-page"
import { useI18n } from "~/context/i18n"

/** NotFound — documented for Open MAGO Kit API/type reference. */
export default function NotFound() {
  const i18n = useI18n()
  return <NotFoundPage title={i18n.t("notFound.title")} status={404} />
}
