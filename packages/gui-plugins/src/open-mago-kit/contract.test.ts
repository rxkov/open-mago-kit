/**
 * @file packages/gui-plugins/src/open-mago-kit/contract.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import {
  buildBoundaryEnvelope,
  MAGO_ADAPTER_ID,
  MAGO_SCHEMA_VERSION,
  MAGO_STABLE_IDS,
  redactBoundaryPayload,
} from "./contract"

describe("Open MAGO Kit boundary contract", () => {
  test("publishes a versioned adapter with stable IDs", () => {
    expect(MAGO_SCHEMA_VERSION).toBe(1)
    expect(MAGO_ADAPTER_ID).toBe("ad_open_mago_kit_interfaces")
    expect(MAGO_STABLE_IDS.interfaces).toBe("ent_open_mago_kit_interfaces")
    expect(MAGO_STABLE_IDS.tools).toBe("ent_open_mago_kit_tools")
    expect(MAGO_STABLE_IDS.traffic).toBe("ent_open_mago_kit_traffic")
    expect(MAGO_STABLE_IDS.websec).toBe("ent_open_mago_kit_websec")
    expect(MAGO_STABLE_IDS.osint).toBe("ent_open_mago_kit_osint")
    expect(MAGO_STABLE_IDS.activity).toBe("ent_open_mago_kit_activity")
  })

  test("redacts secrets before hashing and reports the rules applied", () => {
    const payload = {
      stable_id: MAGO_STABLE_IDS.interfaces,
      source: "bearer abcdef1234567890",
      note: "api_key=abcdef1234567890",
    }

    const redacted = redactBoundaryPayload(payload)

    expect(JSON.stringify(redacted.payload)).not.toContain("abcdef1234567890")
    expect(redacted.rules).toContain("bearer")
    expect(redacted.rules).toContain("secret_field")
  })

  test("applies every sidecar redaction rule before hashing", () => {
    const redacted = redactBoundaryPayload({
      private_key: "-----BEGIN PRIVATE KEY-----\nsecret\n-----END PRIVATE KEY-----",
      jwt: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.signature",
      source: "bearer abcdef1234567890",
      authorization: "token abcdef1234567890",
      "x-auth-token": "abcdef1234567890",
      note: "api_key=abcdef1234567890&token=abcdef1234567890",
      fingerprint: "abcdef1234567890abcdef1234567890",
    })

    expect(redacted.rules).toEqual([
      "private_key",
      "jwt",
      "bearer",
      "authorization",
      "x_auth_token",
      "secret_field",
      "url_token",
      "long_token",
    ])
    expect(JSON.stringify(redacted.payload)).not.toContain("abcdef1234567890")
    expect(JSON.stringify(redacted.payload)).not.toContain("eyJhbGciOiJIUzI1NiJ9")
  })

  test("hashes the canonical redacted payload into an audit envelope", () => {
    const envelope = buildBoundaryEnvelope({
      stableId: MAGO_STABLE_IDS.interfaces,
      action: "catalog.read",
      payload: { surface: "scope", command: "run" },
      prevHash: "0".repeat(64),
      recordedAt: "2026-11-26T00:00:00Z",
    })

    expect(envelope.schema_version).toBe(MAGO_SCHEMA_VERSION)
    expect(envelope.adapter_id).toBe(MAGO_ADAPTER_ID)
    expect(envelope.stable_id).toBe(MAGO_STABLE_IDS.interfaces)
    expect(envelope.audit.hash_algorithm).toBe("sha256")
    expect(envelope.audit.hash).toBe("73210dce2056d5790b5fd2cfa0e076ee7dc179500edd45387d98ca48273f699b")
    expect(envelope.audit.canonical_payload_sha256).toBe(
      "73210dce2056d5790b5fd2cfa0e076ee7dc179500edd45387d98ca48273f699b",
    )
  })
})
