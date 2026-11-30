# Security Specification — Marlon Gomes Rodrigues Real Estate Platform

## 1. Data Invariants
1. Public visitors can ONLY read `settings`, `siteContent`, `socialNetworks`, `integrations` (non-secret IDs), and `developments` / `landingPages` where `published == true`.
2. Public visitors CANNOT list, read, update, or delete `leads`, `leadActivities`, `analyticsEvents`, `admins`, or `auditLogs` (strict PII isolation).
3. Public lead submission (`leads` create) MUST enforce `lgpdConsent == true`, `status == 'Novo'`, bounded string sizes, and exact allowed keys (`hasOnly`).
4. Public analytics creation (`analyticsEvents` create) MUST enforce valid `eventType` enum, bounded path length, and exact allowed keys.
5. Admin mutations require `request.auth != null && request.auth.token.email_verified == true` and verified admin identity (`juniorwebcode@gmail.com` or verified `/admins/{uid}` document).
6. Document IDs on all single-document targets MUST pass `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, max 128 chars).

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/leads/lead1`: denied (PII isolation).
2. Unauthenticated list of `/leads`: denied (query scraping guard).
3. Public user creating a lead with `status: "Convertido"`: denied (state integrity).
4. Public user creating a lead with `lgpdConsent: false`: denied (LGPD invariant).
5. Public user creating a lead with extra shadow field `isAdmin: true`: denied (`hasOnly` guard).
6. Unauthenticated read of unpublished `/developments/draft1` (`published: false`): denied.
7. Non-admin authenticated user updating `/developments/dev1`: denied.
8. Non-admin authenticated user creating `/admins/attackerUid`: denied (privilege escalation guard).
9. Attacker writing 1MB string into `/leads/lead1.message`: denied (size boundary check).
10. Attacker using spoofed email with `email_verified: false` to read `/leads`: denied (email verification guard).
11. Public user deleting `/settings/main`: denied.
12. Invalid path ID (`../etc/passwd` or 500-char ID) on `/developments/{id}`: denied (`isValidId` guard).
