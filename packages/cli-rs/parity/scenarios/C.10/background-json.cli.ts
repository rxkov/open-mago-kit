/**
 * @file packages/cli-rs/parity/scenarios/C.10/background-json.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `background` with `--format json`: a `background_wait` event lists the jobs.
import { defineCli } from "../../cli/run"
import { nowMask, server, textStep } from "./fixture"
import { job, jobs, old, waitingJson, woken } from "./background.cli"

export default defineCli({
  args: ["run", "--format", "json", "hello"],
  server: server({
    events: () => textStep("Started the job."),
    routes: [jobs((count) => (count === 1 ? [old, job] : [old]))],
  }),
  late: { after: waitingJson, events: woken },
  masks: [nowMask],
})
