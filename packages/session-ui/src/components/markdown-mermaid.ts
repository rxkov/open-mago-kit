/**
 * @file packages/session-ui/src/components/markdown-mermaid.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

let sequence = 0

/** renderMermaidSvg — documented for Open MAGO Kit API/type reference. */
export async function renderMermaidSvg(source: string) {
  const pele = await import("pele/lazy")

  if (!pele.detectType(source)) return

  const result = await pele.renderAsync(source, {
    idPrefix: `markdown-mermaid-${sequence++}-`,
    // Pele sizes boxes from measured label widths, so it must measure the font the CSS applies.
    fontFamily: getComputedStyle(document.documentElement).getPropertyValue("--font-family-sans"),
    fontSize: 14,
    images: false,
    linkRel: "noopener noreferrer",
  })

  return result.svg
}
