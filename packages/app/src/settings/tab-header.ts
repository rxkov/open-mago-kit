/**
 * @file packages/app/src/settings/tab-header.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// A settings page's header sticks over its body, and the browser does not count sticky elements when it scrolls focus
// into view. settings.css offsets each focusable control by `--settings-tab-header-height`, which this keeps equal to
// the header's height on `scope`. Returns the cleanup.
/** trackTabHeader — documented for Open MAGO Kit API/type reference. */
export function trackTabHeader(scope: HTMLElement, header: HTMLElement) {
  const observer = new ResizeObserver(() =>
    scope.style.setProperty("--settings-tab-header-height", `${header.offsetHeight}px`),
  )

  observer.observe(header)

  return () => observer.disconnect()
}
