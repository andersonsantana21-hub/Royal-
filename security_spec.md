# Security Specification & Payload-First TDD — Royal Car Manaus

## 1. Data Invariants
1. **Vehicle Visibility & Plate Isolation**: Visitors may only read/list `/vehicles/{vehicleId}` documents whose `status == 'disponivel'`. License plates (`plate`) live in `/vehicles/{vehicleId}/private/{docId}` and are strictly readable/writable only by verified Admins.
2. **No Self-Assigned Admin Privileges**: A customer registering at `/users/{userId}` can only set `role == 'customer'` and `uid == request.auth.uid`. They cannot create or modify `/admins/{userId}` or escalate `role` on update.
3. **PII & Lead Isolation**: Visitors may submit a lead (`/leads/{leadId}`) with `status == 'novo_lead'` and `lgpdConsent == true`, and authenticated customers may only read/list leads where `resource.data.userId == request.auth.uid`. Only Admins may read all leads, modify lead `status`, or access `/customers/{customerId}`.
4. **Immortal & Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` and `userId`/`uid` are immutable on update.
5. **Bounded Arrays & Strict Key Allowlists**: Every document creation enforces `keys().hasAll(...)` and `keys().hasOnly(...)`; every update validates `isValid[Entity](incoming())` and `diff().affectedKeys().hasOnly(...)`.
6. **Favorites Referential Integrity**: Creating a favorite requires `exists(/databases/$(database)/documents/vehicles/$(incoming().vehicleId))` and `incoming().userId == request.auth.uid`.

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **D1 (Self-Admin Privilege Escalation)**: Authenticated non-admin creates `/users/{uid}` with `role: "admin"`.
2. **D2 (Ghost Field Injection on User Update)**: Owner updates `/users/{uid}` injecting `{ name: "Ana", isAdmin: true }`.
3. **D3 (Cross-User PII Read)**: Authenticated customer A attempts `get` on `/users/{customerB}`.
4. **D4 (Unscoped Lead List Scraping)**: Authenticated customer attempts `list` on `/leads` without `where('userId', '==', uid)`.
5. **D5 (Lead Status Tampering)**: Authenticated customer updates their own `/leads/{leadId}` to `status: "venda_concluida"`.
6. **D6 (Lead Creation Without LGPD Consent)**: Visitor creates `/leads/{leadId}` with `lgpdConsent: false`.
7. **D7 (Private Plate Read by Visitor)**: Visitor/customer attempts `get` on `/vehicles/{id}/private/meta`.
8. **D8 (Sold Vehicle Listing by Public)**: Public visitor queries `/vehicles` without `status == 'disponivel'` (e.g. trying to read `status == 'vendido'`).
9. **D9 (Price Tampering on Vehicle)**: Authenticated customer updates `/vehicles/{id}` changing `price` to `1`.
10. **D10 (ID Poisoning / 1KB Document ID)**: Attacker attempts `create` on `/leads/{200-char-invalid-id!}` with special characters.
11. **D11 (Timestamp Spoofing)**: Attacker creates `/leads/{id}` with backdated `createdAt` instead of `request.time`.
12. **D12 (Orphaned Favorite Reference)**: Customer creates `/favorites/{favId}` pointing to nonexistent `vehicleId: "nonexistent-999"`.
