"""
Module: packages/mago-kit-ui/src/defense/secrets/rules.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import re
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class SecretRule:
    name: str
    pattern: re.Pattern[str]
    description: str
    confidence: float = 0.95


RULES: list[SecretRule] = [
    # Cloud / infra
    SecretRule("aws_access_key_id", re.compile(r"\bAKIA[0-9A-Z]{16}\b"), "AWS Access Key ID"),
    SecretRule("aws_secret_access_key", re.compile(r"(?i)aws_secret_access_key\s*[:=]\s*['\"]?([A-Za-z0-9/+=]{40})['\"]?"), "AWS Secret Access Key", 0.99),
    SecretRule("aws_session_token", re.compile(r"(?i)aws_session_token\s*[:=]\s*['\"]?([A-Za-z0-9/+=]{100,})['\"]?"), "AWS Session Token", 0.95),
    SecretRule("gcp_api_key", re.compile(r"\bAIza[0-9A-Za-z\-_]{35}\b"), "Google API Key", 0.98),
    SecretRule("gcp_service_account", re.compile(r'"type"\s*:\s*"service_account"'), "GCP Service Account JSON", 0.95),
    SecretRule("azure_storage_key", re.compile(r"(?i)(DefaultEndpointsProtocol=https;AccountName=[^;]+;AccountKey=)([A-Za-z0-9+/=]{88})"), "Azure Storage Connection String", 0.99),
    # VCS / CI / package registries
    SecretRule("github_token", re.compile(r"\bgh[pousr]_[A-Za-z0-9_]{36,}\b"), "GitHub Token", 0.99),
    SecretRule("github_fine_grained_pat", re.compile(r"\bgithub_pat_[A-Za-z0-9_]{22,}\b"), "GitHub Fine-Grained PAT", 0.99),
    SecretRule("gitlab_token", re.compile(r"\bglpat-[A-Za-z0-9\-_]{20,}\b"), "GitLab PAT", 0.99),
    SecretRule("npm_token", re.compile(r"\bnpm_[A-Za-z0-9]{36}\b"), "NPM Token", 0.99),
    SecretRule("pypi_token", re.compile(r"\bpypi-[A-Za-z0-9_\-]{20,}\b"), "PyPI Token", 0.99),
    # Payments / comms
    SecretRule("stripe_secret_key", re.compile(r"\bsk_live_[A-Za-z0-9]{24,}\b"), "Stripe Live Secret Key", 0.99),
    SecretRule("stripe_test_key", re.compile(r"\bsk_test_[A-Za-z0-9]{24,}\b"), "Stripe Test Secret Key", 0.90),
    SecretRule("slack_token", re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b"), "Slack Token", 0.98),
    SecretRule("slack_webhook", re.compile(r"https://hooks\.slack\.com/services/T[A-Z0-9]+/B[A-Z0-9]+/[A-Za-z0-9]+"), "Slack Webhook URL", 0.99),
    SecretRule("sendgrid_api_key", re.compile(r"\bSG\.[A-Za-z0-9_\-]{16,}\.[A-Za-z0-9_\-]{16,}\b"), "SendGrid API Key", 0.99),
    SecretRule("twilio_api_key", re.compile(r"\bSK[0-9a-fA-F]{32}\b"), "Twilio API Key", 0.95),
    # Keys / tokens
    SecretRule("private_key_block", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"), "Private Key Block", 0.99),
    SecretRule("jwt_token", re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b"), "JWT Token", 0.9),
    SecretRule("google_oauth_token", re.compile(r"\bya29\.[0-9A-Za-z\-_]+\b"), "Google OAuth Access Token", 0.95),
    SecretRule("openai_api_key", re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9]{20,}\b"), "OpenAI-style API Key", 0.90),
    SecretRule("anthropic_api_key", re.compile(r"\bsk-ant-[A-Za-z0-9\-_]{20,}\b"), "Anthropic API Key", 0.99),
    # Database / connection strings
    SecretRule("database_uri", re.compile(r"\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp)://[^\s'\"<>]+"), "Database/Service URI with credentials", 0.90),
    # More providers (Gitleaks/TruffleHog-inspired)
    SecretRule("discord_webhook", re.compile(r"https://discord(?:app)?\.com/api/webhooks/[0-9]+/[A-Za-z0-9_\-]+"), "Discord Webhook", 0.99),
    SecretRule("telegram_bot_token", re.compile(r"\b[0-9]{8,10}:[A-Za-z0-9_-]{35}\b"), "Telegram Bot Token", 0.95),
    SecretRule("heroku_api_key", re.compile(r"(?i)heroku[_-]?api[_-]?key\s*[:=]\s*['\"]?([0-9a-fA-F-]{36})['\"]?"), "Heroku API Key", 0.95),
    SecretRule("mailgun_api_key", re.compile(r"\bkey-[0-9a-zA-Z]{32}\b"), "Mailgun API Key", 0.95),
    SecretRule("firebase_key", re.compile(r"\bAAAA[A-Za-z0-9_-]{7}:[A-Za-z0-9_-]{140}\b"), "Firebase Cloud Messaging Key", 0.95),
    SecretRule("mailchimp_api_key", re.compile(r"\b[0-9a-f]{32}-us[0-9]{1,2}\b"), "Mailchimp API Key", 0.97),
    SecretRule("newrelic_api_key", re.compile(r"\bNRAK-[A-Z0-9]{27}\b"), "New Relic API Key", 0.99),
    SecretRule("digitalocean_pat", re.compile(r"\bdop_v1_[a-f0-9]{64}\b"), "DigitalOcean Personal Access Token", 0.99),
    SecretRule("digitalocean_oauth", re.compile(r"\bdoo_v1_[a-f0-9]{64}\b"), "DigitalOcean OAuth Token", 0.99),
    # Generic
    SecretRule("generic_secret_assignment", re.compile(r"(?i)\b(api[_-]?key|secret|token|password|passwd|pwd)\b\s*[:=]\s*['\"]([^\s'\"]{8,})['\"]"), "Generic Secret Assignment", 0.75),
]

PLACEHOLDER_VALUES = {
    "example", "changeme", "password", "token", "secret", "your_token_here",
    "your-password", "your_password", "dummy", "test", "null", "none",
}
