/**
 * @file packages/gui-plugins/src/schemes.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { CustomScheme } from "electron"

import { previewScheme } from "./browser/scheme"

// Registered before app.ready. Only the owning plugin's partition installs a handler. In particular the scheme
// is not local, cannot bypass CSP, and does not support service workers or persistent background registrations.
/** schemes — documented for Open MAGO Kit API/type reference. */
export const schemes: CustomScheme[] = [
  { scheme: previewScheme, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]
