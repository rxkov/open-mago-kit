/**
 * @file packages/gui-plugins/src/open-mago-kit/interfaces.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import {
  magoCliCommands,
  magoCockpitKeys,
  magoSurfaceSlugs,
  magoToolIds,
} from "./interfaces"
import { magoPanelIds } from "./panels"

describe("Open MAGO Kit interface catalog", () => {
  test("exposes sidecar surfaces, commands, bindings and tools as typed metadata", () => {
    expect(magoSurfaceSlugs).toContain("scope")
    expect(magoSurfaceSlugs).toContain("osint-results")
    expect(magoSurfaceSlugs).toContain("osint-catalog")
    expect(magoSurfaceSlugs).toContain("osint-graph")
    expect(magoCliCommands).toContain("scope")
    expect(magoCliCommands).toContain("run")
    expect(magoCockpitKeys).toContain("f12")
    expect(magoToolIds).toContain("keylog")
    expect(magoToolIds).toContain("asn-pivot")
  })

  test("registers the interfaces panel", () => {
    expect(magoPanelIds).toContain("interfaces")
  })
})
