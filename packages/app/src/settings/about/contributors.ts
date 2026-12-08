/**
 * @file packages/app/src/settings/about/contributors.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

const CREDITED_CONTRIBUTORS = 16

let request: Promise<number> | undefined

/** FALLBACK_OTHER_CONTRIBUTORS — documented for Open MAGO Kit API/type reference. */
export const FALLBACK_OTHER_CONTRIBUTORS = 935

/** otherContributorCount — documented for Open MAGO Kit API/type reference. */
export function otherContributorCount(link: string | null) {
  const total = Number.parseInt(link?.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/)?.[1] ?? "", 10)

  if (!Number.isFinite(total) || total <= CREDITED_CONTRIBUTORS) return FALLBACK_OTHER_CONTRIBUTORS

  return total - CREDITED_CONTRIBUTORS
}

/** loadOtherContributorCount — documented for Open MAGO Kit API/type reference. */
export function loadOtherContributorCount(fetcher: typeof fetch) {
  request ??= fetcher("https://api.github.com/repos/anomalyco/opencode/contributors?anon=1&per_page=1", {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  }).then(
    (response) => (response.ok ? otherContributorCount(response.headers.get("Link")) : FALLBACK_OTHER_CONTRIBUTORS),
    () => FALLBACK_OTHER_CONTRIBUTORS,
  )

  return request
}
