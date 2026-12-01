import { expect, test } from "bun:test"
import { DEV_ELECTRON_ENTRY, withDevElectronEntry } from "./dev-electron"

test("dev Electron launches the isolated main bundle unless an entry is already chosen", () => {
  expect(DEV_ELECTRON_ENTRY).toBe("out-dev/main/index.js")
  expect(withDevElectronEntry({}).ELECTRON_ENTRY).toBe(DEV_ELECTRON_ENTRY)
  expect(withDevElectronEntry({ ELECTRON_ENTRY: "custom/main.js" }).ELECTRON_ENTRY).toBe("custom/main.js")
})
