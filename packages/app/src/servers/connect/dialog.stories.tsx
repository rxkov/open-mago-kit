/**
 * @file packages/app/src/servers/connect/dialog.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { address, field, link, password, serverStory, submit } from "./connect.fixture"
import type { ServerConnectTarget } from "./machine"

const edit = {
  kind: "edit",
  original: { url: address, displayName: "Build cluster", password: undefined, unauthorized: false },
} satisfies ServerConnectTarget

export default {
  title: "App/Dialogs/Add Server",
  id: "app-dialog-add-server",
}

/** PairingLink — documented for Open MAGO Kit API/type reference. */
export const PairingLink = serverStory()

/** Password — documented for Open MAGO Kit API/type reference. */
export const Password = serverStory({ events: [password] })

/** ReadyToPair — documented for Open MAGO Kit API/type reference. */
export const ReadyToPair = serverStory({ events: [field("link", link), field("name", "Build cluster")] })

/** InvalidLink — documented for Open MAGO Kit API/type reference. */
export const InvalidLink = serverStory({ events: [field("link", "incomplete"), submit] })

/** LegacyLink — documented for Open MAGO Kit API/type reference. */
export const LegacyLink = serverStory({ events: [field("link", `${address}/connect#example`), submit] })

/** ExpiredLink — documented for Open MAGO Kit API/type reference. */
export const ExpiredLink = serverStory({ events: [field("link", link), submit], exchange: "expired" })

/** UnreachableLink — documented for Open MAGO Kit API/type reference. */
export const UnreachableLink = serverStory({ events: [field("link", link), submit], exchange: "unreachable" })

/** InvalidAddress — documented for Open MAGO Kit API/type reference. */
export const InvalidAddress = serverStory({ events: [password, field("url", "file:///example"), submit] })

/** ConnectionFailed — documented for Open MAGO Kit API/type reference. */
export const ConnectionFailed = serverStory({ events: [password, field("url", address), submit], check: "unreachable" })

/** MixedContent — documented for Open MAGO Kit API/type reference. */
export const MixedContent = serverStory({
  events: [password, field("url", "http://build.example.test"), submit],
  check: "unreachable",
})

/** Checking — documented for Open MAGO Kit API/type reference. */
export const Checking = serverStory({ events: [field("link", link), submit], check: "pending" })

/** CameraProbing — documented for Open MAGO Kit API/type reference. */
export const CameraProbing = serverStory({ camera: "probing" })

/** CameraUnavailable — documented for Open MAGO Kit API/type reference. */
export const CameraUnavailable = serverStory({ camera: "unavailable" })

/** CameraInsecure — documented for Open MAGO Kit API/type reference. */
export const CameraInsecure = serverStory({ camera: "insecure" })

/** NativePairing — documented for Open MAGO Kit API/type reference. */
export const NativePairing = serverStory({ camera: "none" })

/** Scanning — documented for Open MAGO Kit API/type reference. */
export const Scanning = serverStory({ scanner: "ready" })

/** OpeningCamera — documented for Open MAGO Kit API/type reference. */
export const OpeningCamera = serverStory({ scanner: "opening" })

/** RedeemingScan — documented for Open MAGO Kit API/type reference. */
export const RedeemingScan = serverStory({ scanner: "redeeming" })

/** CameraError — documented for Open MAGO Kit API/type reference. */
export const CameraError = serverStory({ scanner: "denied" })

/** InvalidQrCode — documented for Open MAGO Kit API/type reference. */
export const InvalidQrCode = serverStory({ scanner: "invalid" })

/** DecodeFailed — documented for Open MAGO Kit API/type reference. */
export const DecodeFailed = serverStory({ scanner: "decode" })

/** ExpiredQrCode — documented for Open MAGO Kit API/type reference. */
export const ExpiredQrCode = serverStory({ scanner: "expired" })

/** ScanTimedOut — documented for Open MAGO Kit API/type reference. */
export const ScanTimedOut = serverStory({ scanner: "timeout" })

/** EditPassword — documented for Open MAGO Kit API/type reference. */
export const EditPassword = serverStory({ target: edit })

/** SignedOut — documented for Open MAGO Kit API/type reference. */
export const SignedOut = serverStory({ target: { ...edit, original: { ...edit.original, unauthorized: true } } })

/** Closed — documented for Open MAGO Kit API/type reference. */
export const Closed = serverStory({ closed: true })
