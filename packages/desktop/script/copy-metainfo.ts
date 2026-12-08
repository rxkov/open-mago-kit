/**
 * @file packages/desktop/script/copy-metainfo.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { resolveChannel } from "./utils"

const arg = process.argv[2]

const channel = arg === "dev" || arg === "beta" || arg === "prod" ? arg : resolveChannel()

const appId = channel === "prod" ? "ai.opencode.desktop" : `ai.opencode.desktop.${channel}`

const productName =
  channel === "prod" ? "Open MAGO Kit" : `Open MAGO Kit ${channel.charAt(0).toUpperCase() + channel.slice(1)}`

const summary = `Local Mac GUI shell backed by the mago-kit sidecar${channel !== "prod" ? ` (${channel})` : ""}`

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<component type="desktop-application">
  <id>${appId}</id>

  <metadata_license>CC0-1.0</metadata_license>
  <project_license>MIT</project_license>

  <name>${productName}</name>
  <summary>${summary}</summary>

  <developer id="mago">
    <name>MAGO</name>
  </developer>

  <description>
    <p>
      Open MAGO Kit is a local Mac GUI shell backed by the mago-kit sidecar.
    </p>
  </description>

  <launchable type="desktop-id">${appId}.desktop</launchable>

  <content_rating type="oars-1.1" />
</component>
`

await Bun.write(`resources/${appId}.metainfo.xml`, xml)

console.log(`Generated metainfo for ${channel} at resources/${appId}.metainfo.xml`)
