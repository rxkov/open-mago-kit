/**
 * @file packages/cli-rs/crates/plugin/examples/pipe/printer/loud.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// A module of the printer's own, which prints as it loads and when called.
console.log("loud.ts loads")
process.stdout.write("loud.ts writes as it loads\n")

/** shout — documented for Open MAGO Kit API/type reference. */
export function shout(when: string) {
  console.log(`loud.ts shouts in ${when}`)
  process.stdout.write(`loud.ts writes in ${when}\n`)
}
