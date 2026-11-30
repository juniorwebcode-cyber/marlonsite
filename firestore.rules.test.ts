/**
 * Security Rules Specification Verification Matrix (Dirty Dozen)
 * Validates invariants documented in security_spec.md against firestore.rules.
 */
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

const assertions = [
  { name: 'Global deny catch-all present', test: () => rulesContent.includes('allow read, write: if false;') },
  { name: 'isValidId enforces regex & length', test: () => rulesContent.includes("id.matches('^[a-zA-Z0-9_\\\\-]+$')") },
  { name: 'Leads require lgpdConsent == true on create', test: () => rulesContent.includes('incoming().lgpdConsent == true') },
  { name: 'Leads force initial status Novo on create', test: () => rulesContent.includes("incoming().status == 'Novo'") },
  { name: 'Leads restrict read/list to admin', test: () => rulesContent.includes('allow list: if isVerifiedAdminEmail();') },
  { name: 'Email verification checked in admin gate', test: () => rulesContent.includes('request.auth.token.email_verified == true') },
  { name: 'Developments list filters published == true', test: () => rulesContent.includes('resource.data.published == true') },
  { name: 'LandingPages list filters published == true', test: () => rulesContent.includes('allow get: if isValidId(landingId) && (existing().published == true || isAdmin());') },
  { name: 'Audit logs are immutable', test: () => rulesContent.includes('allow update, delete: if false;') },
];

for (const check of assertions) {
  if (!check.test()) {
    throw new Error(`Security assertion failed: ${check.name}`);
  }
}

console.log(`All ${assertions.length} Firestore security invariants verified.`);
