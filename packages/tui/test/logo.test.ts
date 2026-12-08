/**
 * @file packages/tui/test/logo.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { expect, test } from "bun:test"
import { go, logo } from "../src/logo"

test("wordmark reads MAGO KIT", () => {
  expect(logo.left).toEqual([
    "█  █  ▄▄   ▄▄▄  ▄▄▄",
    "█▀▀█ █▀▀█ █▀▀█ █▀▀█",
    "█^^█ █^^█ █__^ █__█",
    "▀  ▀ ▀  ▀ ▀__▀ ▀__▀",
  ])
  expect(logo.right).toEqual([
    "█  █ ████ ████",
    "█▀▄   ██   ██ ",
    "█^^█   ██   ██ ",
    "▀  ▀ ████  ██ ",
  ])
})

test("compact mark reads M", () => {
  expect(go.right.slice(1)).toEqual(["█▀▀█", "█^^█", "▀  ▀"])
})
