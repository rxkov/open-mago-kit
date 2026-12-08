/**
 * @file packages/tui/src/audio.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

declare module "*.mp3" {
  const path: string
  export default path
}

declare module "@opencode/ui/audio/*.mp3" {
  const path: string
  export default path
}
