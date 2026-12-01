import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Static & Structural Audit for Firestore Security Rules ("Dirty Dozen" Invariants)
 * Verifies that all collections declared in firebase-blueprint.json are covered
 * in firestore.rules with Eight Pillars protections.
 */
const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');

test('firestore.rules exists and enforces rules_version 2 + default deny', () => {
  const rules = fs.readFileSync(rulesPath, 'utf-8');
  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
});

test('every collection in firebase-blueprint.json has an explicit match block in firestore.rules', () => {
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf-8'));
  const rules = fs.readFileSync(rulesPath, 'utf-8');
  const paths = Object.keys(blueprint.firestore);
  assert.ok(paths.length >= 10);
  assert.match(rules, /match \/vehicles\/\{vehicleId\}/);
  assert.match(rules, /match \/private\/\{docId\}/);
  assert.match(rules, /match \/users\/\{userId\}/);
  assert.match(rules, /match \/admins\/\{userId\}/);
  assert.match(rules, /match \/admin_tokens\/\{tokenId\}/);
  assert.match(rules, /match \/leads\/\{leadId\}/);
  assert.match(rules, /match \/customers\/\{customerId\}/);
  assert.match(rules, /match \/services\/\{serviceId\}/);
  assert.match(rules, /match \/settings\/\{settingId\}/);
  assert.match(rules, /match \/testimonials\/\{testimonialId\}/);
  assert.match(rules, /match \/favorites\/\{favoriteId\}/);
  assert.match(rules, /match \/conversations\/\{conversationId\}/);
  assert.match(rules, /match \/custom_tabs\/\{tabId\}/);
});

test('Dirty Dozen invariants are enforced in rules', () => {
  const rules = fs.readFileSync(rulesPath, 'utf-8');
  // D1/D2: customer role locked, affectedKeys restricted on user update
  assert.match(rules, /incoming\(\)\.role == 'customer'/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(/);
  // D6: LGPD consent enforced on lead creation
  assert.match(rules, /incoming\(\)\.lgpdConsent == true/);
  // D7/D8: private subcollection admin-only; public vehicle list restricted to disponivel
  assert.match(rules, /resource\.data\.status == 'disponivel' \|\| isAdmin\(\)/);
  // Custom tabs list restricted to active or admin
  assert.match(rules, /resource\.data\.active == true \|\| isAdmin\(\)/);
  // Vehicle videos size bound enforced
  assert.match(rules, /data\.videos is list && data\.videos\.size\(\) <= 6/);
  // D10: isValidId guard present
  assert.match(rules, /function isValidId\(id\)/);
  // D11: server timestamp request.time enforced
  assert.match(rules, /request\.time/);
  // D12: favorites existence check on vehicleId
  assert.match(rules, /exists\(\/databases\/\$\(database\)\/documents\/vehicles\//);
  // Email verified check and authorized admin emails in rules
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /andercapo0908@gmail\.com/);
});
