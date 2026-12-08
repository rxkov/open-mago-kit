"""
Module: packages/mago-kit-ui/src/web/auth/__init__.py

Repository documentation for the Open MAGO Kit codebase.
"""

from .jwt import ParsedJWT, ValidationResult, parse_jwt, validate_jwt_claims
from .oidc import AuditFinding, audit_oidc_config, audit_redirect_uri

__all__ = ['AuditFinding','ParsedJWT','ValidationResult','audit_oidc_config','audit_redirect_uri','parse_jwt','validate_jwt_claims']
