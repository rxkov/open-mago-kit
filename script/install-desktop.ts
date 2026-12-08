#!/usr/bin/env bun
/**
 * @file script/install-desktop.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { $ } from "bun"
import { existsSync, rmSync } from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dir, "..")
process.chdir(root)

const hwArm = new TextDecoder().decode(Bun.spawnSync(["sysctl", "-n", "hw.optional.arm64"]).stdout).trim() === "1"
const machine = hwArm ? "arm64" : new TextDecoder().decode(Bun.spawnSync(["uname", "-m"]).stdout).trim()
const arch = machine === "arm64" ? "arm64" : "x64"
// desktop utils map darwin-x64 -> cli-darwin-x64-baseline
const cliTarget = arch === "arm64" ? "darwin-arm64" : "darwin-x64-baseline"
const cliPkg = arch === "arm64" ? "cli-darwin-arm64" : "cli-darwin-x64-baseline"
const desktopTarget = `darwin-${arch}`
const appTar = path.join(root, "dist/desktop", `open-mago-kit-desktop-mac-${arch}.app.tar`)
const appName = "Open MAGO Kit.app"
const installPath = `/Applications/${appName}`
const env = {
  ...process.env,
  OPENCODE_CHANNEL: process.env.OPENCODE_CHANNEL ?? "prod",
  OPENCODE_VERSION: process.env.OPENCODE_VERSION ?? "1.18.0",
}

console.log(`==> desktop ${desktopTarget}, cli ${cliTarget} (${env.OPENCODE_CHANNEL}/${env.OPENCODE_VERSION})`)

console.log("==> building CLI")
await $`bun run packages/cli/script/build.ts --skip-web-ui`.env({
  ...env,
  OPENCODE_TARGET: cliTarget,
})

const cliBin = path.join(root, "packages/cli/dist", cliPkg, "bin/opencode")
if (!existsSync(cliBin)) throw new Error(`CLI not found: ${cliBin}`)

console.log("==> building desktop")
await $`bun run --cwd packages/desktop build`.env({
  ...env,
  OPENCODE_TARGET: desktopTarget,
})

console.log("==> packing desktop")
await $`bun run --cwd packages/desktop pack`.env({
  ...env,
  OPENCODE_TARGET: desktopTarget,
})

if (!existsSync(appTar)) throw new Error(`App tar not found: ${appTar}`)

console.log(`==> installing to ${installPath}`)
rmSync(installPath, { recursive: true, force: true })
await $`tar -xf ${appTar} -C /Applications`

if (!existsSync(installPath)) throw new Error(`Install failed: ${installPath}`)
console.log(`==> installed ${installPath}`)
