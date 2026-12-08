/**
 * @file packages/app/src/servers/connect/screen.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { address, field, link, password, screenStory, submit } from "./connect.fixture"

export default {
  title: "App/Servers/Connect to Server",
  id: "app-connect-to-server",
  parameters: { layout: "fullscreen" },
}

/** PairingLink — documented for Open MAGO Kit API/type reference. */
export const PairingLink = screenStory()

/** ReadyToPair — documented for Open MAGO Kit API/type reference. */
export const ReadyToPair = screenStory({ events: [field("link", link)] })

// A signed-out server keeps its original address when the new pairing token works there.
/** PairAgain — documented for Open MAGO Kit API/type reference. */
export const PairAgain = screenStory({ url: "https://saved.example.test", events: [field("link", link)] })

/** Password — documented for Open MAGO Kit API/type reference. */
export const Password = screenStory({ events: [password] })

/** BareServerAddress — documented for Open MAGO Kit API/type reference. */
export const BareServerAddress = screenStory({ events: [field("link", address), submit] })

/** InvalidLink — documented for Open MAGO Kit API/type reference. */
export const InvalidLink = screenStory({ events: [field("link", "incomplete"), submit] })

/** LegacyLink — documented for Open MAGO Kit API/type reference. */
export const LegacyLink = screenStory({ events: [field("link", `${address}/connect#example`), submit] })

/** ExpiredLink — documented for Open MAGO Kit API/type reference. */
export const ExpiredLink = screenStory({ events: [field("link", link), submit], exchange: "expired" })

/** UnreachableLink — documented for Open MAGO Kit API/type reference. */
export const UnreachableLink = screenStory({ events: [field("link", link), submit], exchange: "unreachable" })

/** MixedContent — documented for Open MAGO Kit API/type reference. */
export const MixedContent = screenStory({
  events: [field("link", "http://build.example.test/auth/connect/example"), submit],
  exchange: "unreachable",
})

/** Checking — documented for Open MAGO Kit API/type reference. */
export const Checking = screenStory({ events: [field("link", link), submit], check: "pending" })

/** ConnectionFailed — documented for Open MAGO Kit API/type reference. */
export const ConnectionFailed = screenStory({ events: [field("link", link), submit], check: "unreachable" })

/** InvalidAddress — documented for Open MAGO Kit API/type reference. */
export const InvalidAddress = screenStory({ events: [password, field("url", "file:///example"), submit] })

/** CameraProbing — documented for Open MAGO Kit API/type reference. */
export const CameraProbing = screenStory({ camera: "probing" })

/** CameraUnavailable — documented for Open MAGO Kit API/type reference. */
export const CameraUnavailable = screenStory({ camera: "unavailable" })

/** CameraInsecure — documented for Open MAGO Kit API/type reference. */
export const CameraInsecure = screenStory({ camera: "insecure" })

/** NativePairing — documented for Open MAGO Kit API/type reference. */
export const NativePairing = screenStory({ camera: "none" })

/** OpeningCamera — documented for Open MAGO Kit API/type reference. */
export const OpeningCamera = screenStory({ scanner: "opening" })

/** Scanning — documented for Open MAGO Kit API/type reference. */
export const Scanning = screenStory({ scanner: "ready" })

/** RetryAfterScan — documented for Open MAGO Kit API/type reference. */
export const RetryAfterScan = screenStory({ scanner: "ready", check: "unreachable" })

/** RedeemingScan — documented for Open MAGO Kit API/type reference. */
export const RedeemingScan = screenStory({ scanner: "redeeming" })

/** CameraError — documented for Open MAGO Kit API/type reference. */
export const CameraError = screenStory({ scanner: "denied" })

/** InvalidQrCode — documented for Open MAGO Kit API/type reference. */
export const InvalidQrCode = screenStory({ scanner: "invalid" })

/** ExpiredQrCode — documented for Open MAGO Kit API/type reference. */
export const ExpiredQrCode = screenStory({ scanner: "expired" })

/** DecodeFailed — documented for Open MAGO Kit API/type reference. */
export const DecodeFailed = screenStory({ scanner: "decode" })

/** ScanTimedOut — documented for Open MAGO Kit API/type reference. */
export const ScanTimedOut = screenStory({ scanner: "timeout" })
