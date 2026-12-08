/**
 * @file services/site/src/component/site/voice/state.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createSignal } from "solid-js"

// Voice mode's shared state, loaded with every page.
//
// "closed": the orb rests in the bottom-right corner.
// "asking": the browser is asking for the microphone.
// "active": voice mode is on (listening, thinking, speaking or paused).
/** VoicePhase — documented for Open MAGO Kit API/type reference. */
export type VoicePhase = "closed" | "asking" | "active"

// Kept for the visit, so a full page load comes back closed or paused (an active session returns
// paused, waiting for a click; nothing listens or asks for the microphone on its own).
/** voiceSessionKey — documented for Open MAGO Kit API/type reference. */
export const voiceSessionKey = "opencode-voice-session"
const restored = typeof sessionStorage !== "undefined" && sessionStorage.getItem(voiceSessionKey) === "paused"

/** export — documented for Open MAGO Kit API/type reference. */
export const [voicePhase, setVoicePhase] = createSignal<VoicePhase>(restored ? "active" : "closed")

/** The live voice level, 0–1 (the microphone, or the assistant while it speaks), written every frame. */
export const voiceLevel = { value: 0 }
