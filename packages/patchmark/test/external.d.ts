/**
 * @file packages/patchmark/test/external.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

declare module "commonmark" {
  /** Parser — documented for Open MAGO Kit API/type reference. */
  export class Parser {
    parse(input: string): unknown
  }

  /** HtmlRenderer — documented for Open MAGO Kit API/type reference. */
  export class HtmlRenderer {
    render(ast: unknown): string
  }
}

declare module "commonmark-spec" {
  /** SpecTest — documented for Open MAGO Kit API/type reference. */
  export interface SpecTest {
    markdown: string
    html: string
    example: number
    start_line: number
    end_line: number
    section: string
  }

  /** tests — documented for Open MAGO Kit API/type reference. */
  export const tests: SpecTest[]
}
