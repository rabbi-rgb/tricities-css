# Public repository security

This repository contains public frontend assets. Do not commit real donor/contact records, registration/receipt data, raw browser exports, private CMS backups, access tokens or credentials. Use synthetic test data and sanitized minimal fixtures. Public styling must never be used as access control; configure restricted event information at its authoritative source.

Before committing run `node scripts/check-public-source.cjs`. The public-source CI job checks the tracked tree and its own unit tests. It is a limited pattern/path guard, not a complete secret/PII scanner or deployment gate. Review every change for private information, including binary metadata and saved screenshots. Report suspected leaks privately to the repository owner; rotate exposed credentials promptly and remediate repository history if necessary.

Retain required pinned public assets for rollback. Do not publish operational applications or private data on the same origin as public assets. Keep access-controlled administrative workflows and backups separate.
