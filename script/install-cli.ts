#!/usr/bin/env bun
/**
 * @file script/install-cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { $ } from "bun"
import { chmodSync, cpSync, existsSync } from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dir, "..")
process.chdir(root)

const hwArm = new TextDecoder().decode(Bun.spawnSync(["sysctl", "-n", "hw.optional.arm64"]).stdout).trim() === "1"
const machine = hwArm ? "arm64" : new TextDecoder().decode(Bun.spawnSync(["uname", "-m"]).stdout).trim()
const arch = machine === "arm64" ? "arm64" : "x64-baseline"
const target = `darwin-${arch}`
const pkg = `cli-darwin-${arch}`
const src = path.join(root, "packages/cli/dist", pkg, "bin/opencode")
const dest = "/Applications/open-mago-kit"
const env = {
  ...process.env,
  OPENCODE_CHANNEL: process.env.OPENCODE_CHANNEL ?? "prod",
  OPENCODE_VERSION: process.env.OPENCODE_VERSION ?? "1.18.0",
  OPENCODE_TARGET: target,
}

console.log(`==> building CLI ${target} (${env.OPENCODE_CHANNEL}/${env.OPENCODE_VERSION})`)
await $`bun run packages/cli/script/build.ts --skip-web-ui`.env(env)

if (!existsSync(src)) throw new Error(`CLI not found: ${src}`)
cpSync(src, dest)
chmodSync(dest, 0o755)
console.log(`==> installed ${dest}`)
