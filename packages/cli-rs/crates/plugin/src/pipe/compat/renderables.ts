/**
 * @file packages/cli-rs/crates/plugin/src/pipe/compat/renderables.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Renderable constructors produce the same virtual nodes as JSX. The host owns layout and painting.
import { setProp, VNode } from "./render"

type Options = Record<string, unknown> | undefined

class Built extends VNode {
  constructor(tag: string, options: Options) {
    super(tag)
    for (const [name, value] of Object.entries(options ?? {})) setProp(this, name, value)
  }

  // The host frees what it built for the node once no tree holds it.
  destroy() {}

  destroyRecursively() {}
}

/** BoxRenderable — documented for Open MAGO Kit API/type reference. */
export class BoxRenderable extends Built {
  constructor(_renderer: unknown, options?: Options) {
    super("box", options)
  }
}

/** TextRenderable — documented for Open MAGO Kit API/type reference. */
export class TextRenderable extends Built {
  constructor(_renderer: unknown, options?: Options) {
    super("text", options)
  }
}

/** MarkdownRenderable — documented for Open MAGO Kit API/type reference. */
export class MarkdownRenderable extends Built {
  constructor(_renderer: unknown, options?: Options) {
    super("markdown", options)
  }
}

/** CodeRenderable — documented for Open MAGO Kit API/type reference. */
export class CodeRenderable extends Built {
  constructor(_renderer: unknown, options?: Options) {
    super("code", options)
  }
}

/** ScrollBoxRenderable — documented for Open MAGO Kit API/type reference. */
export class ScrollBoxRenderable extends Built {
  constructor(_renderer: unknown, options?: Options) {
    super("scrollbox", options)
  }
}

/** InputRenderable — documented for Open MAGO Kit API/type reference. */
export class InputRenderable extends Built {
  constructor(_renderer: unknown, options?: Options) {
    super("input", options)
  }
}

// What a code block's `defaultRender()` returns: the host's own code view of the fence (`Node::Fence`), whose `bg` the
// renderer may set.
/** FenceRenderable — documented for Open MAGO Kit API/type reference. */
export class FenceRenderable extends VNode {
  constructor() {
    super("fence")
  }
}
