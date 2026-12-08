/**
 * @file packages/ui/src/storybook/fixtures.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export const diff = {
  before: {
    name: "src/greet.ts",
    contents: `export function greet(name: string) {
  return \`Hello, \${name}!\`
}
`,
  },
  after: {
    name: "src/greet.ts",
    contents: `export function greet(name: string, excited = false) {
  const message = \`Hello, \${name}!\`
  return excited ? \`\${message}!!\` : message
}
`,
  },
}

/** code — documented for Open MAGO Kit API/type reference. */
export const code = {
  name: "src/calc.ts",
  contents: `export function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

/** average — documented for Open MAGO Kit API/type reference. */
export function average(values: number[]) {
  if (values.length === 0) return 0
  return sum(values) / values.length
}
`,
}

/** markdown — documented for Open MAGO Kit API/type reference. */
export const markdown = [
  "# Markdown",
  "",
  "Use **Markdown** for rich text.",
  "",
  "## Highlights",
  "- Headings, lists, and code blocks",
  "- Inline `code` and links",
  "",
  "```ts",
  "export const value = 42",
  "```",
  "",
  "More at https://example.com/docs",
].join("\n")

/** changes — documented for Open MAGO Kit API/type reference. */
export const changes = {
  additions: 18,
  deletions: 6,
}
