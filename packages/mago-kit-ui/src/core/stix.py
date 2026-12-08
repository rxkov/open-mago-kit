"""
STIX 2.1 output formatter (#1169).

Converts entity dicts (from NER or manual input) into a valid STIX 2.1 bundle.
No external deps — pure dict construction per the STIX 2.1 spec.

Supported entity types:
  ip, domain, email, md5, sha1, sha256, cve → indicator objects
  observed-data                              → observed-data objects
  relationship                               → relationship objects
"""

import uuid
from datetime import UTC, datetime
from typing import Any

_SPEC_VERSION = "2.1"
_BUNDLE_TYPE = "bundle"

# IOC type → STIX pattern template
_IOC_PATTERNS: dict[str, str] = {
    "ip": "[ipv4-addr:value = '{value}']",
    "domain": "[domain-name:value = '{value}']",
    "email": "[email-addr:value = '{value}']",
    "md5": "[file:hashes.'MD5' = '{value}']",
    "sha1": "[file:hashes.'SHA-1' = '{value}']",
    "sha256": "[file:hashes.'SHA-256' = '{value}']",
    "cve": "[vulnerability:name = '{value}']",
    "url": "[url:value = '{value}']",
}

# IOC type → STIX indicator name template
_IOC_NAMES: dict[str, str] = {
    "ip": "Malicious IP: {value}",
    "domain": "Malicious Domain: {value}",
    "email": "Malicious Email: {value}",
    "md5": "File Hash (MD5): {value}",
    "sha1": "File Hash (SHA-1): {value}",
    "sha256": "File Hash (SHA-256): {value}",
    "cve": "Vulnerability: {value}",
    "url": "Malicious URL: {value}",
}


def _now_iso() -> str:
    return datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def _stix_id(obj_type: str) -> str:
    return f"{obj_type}--{uuid.uuid4()}"


def _make_indicator(entity: dict, now: str) -> dict:
    """Convert an IOC entity to a STIX 2.1 indicator object."""
    ioc_type = entity.get("type", "")
    value = entity.get("value", "")
    pattern_tpl = _IOC_PATTERNS.get(ioc_type, "[x-unknown:value = '{value}']")
    name_tpl = _IOC_NAMES.get(ioc_type, "IOC: {value}")
    return {
        "type": "indicator",
        "spec_version": _SPEC_VERSION,
        "id": _stix_id("indicator"),
        "created": now,
        "modified": now,
        "name": name_tpl.format(value=value),
        "pattern": pattern_tpl.format(value=value),
        "pattern_type": "stix",
        "valid_from": now,
        "indicator_types": ["malicious-activity"],
        "labels": [ioc_type],
    }


def _make_observed_data(entity: dict, now: str) -> dict:
    """Build a STIX 2.1 observed-data object from an entity dict."""
    return {
        "type": "observed-data",
        "spec_version": _SPEC_VERSION,
        "id": _stix_id("observed-data"),
        "created": now,
        "modified": now,
        "first_observed": entity.get("first_observed", now),
        "last_observed": entity.get("last_observed", now),
        "number_observed": entity.get("count", 1),
        "object_refs": entity.get("object_refs", []),
    }


def _make_relationship(entity: dict, now: str) -> dict:
    """Build a STIX 2.1 relationship object."""
    return {
        "type": "relationship",
        "spec_version": _SPEC_VERSION,
        "id": _stix_id("relationship"),
        "created": now,
        "modified": now,
        "relationship_type": entity.get("relationship_type", "related-to"),
        "source_ref": entity.get("source_ref", ""),
        "target_ref": entity.get("target_ref", ""),
        "description": entity.get("description", ""),
    }


_ENTITY_BUILDERS = {
    "observed-data": _make_observed_data,
    "relationship": _make_relationship,
}


def to_stix_bundle(entities: list[dict]) -> dict:
    """
    Convert a list of entity dicts to a STIX 2.1 bundle.

    Each entity must have at minimum:
      - "type": one of the IOC types (ip/domain/email/md5/sha1/sha256/cve)
                or "observed-data" / "relationship"
      - "value": the raw IOC string (for IOC types)

    Returns a valid STIX 2.1 bundle dict ready for JSON serialisation.
    """
    now = _now_iso()
    stix_objects = list(map(_dispatch_entity(now), entities))
    return {
        "type": _BUNDLE_TYPE,
        "id": _stix_id("bundle"),
        "spec_version": _SPEC_VERSION,
        "objects": stix_objects,
    }


def _dispatch_entity(now: str) -> Any:
    """Return a point-free mapper that builds the right STIX object per entity type."""

    def _build(entity: dict) -> dict:
        builder = _ENTITY_BUILDERS.get(entity.get("type", ""))
        return builder(entity, now) if builder else _make_indicator(entity, now)

    return _build
