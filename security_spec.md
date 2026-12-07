# Security Specification — Loto Crunch Customer Profiles, Cart, Orders & Delivery Agent Fleet

## 1. Data Invariants

1. **Default Deny**: All paths not explicitly matched (`/{document=**}`) deny all reads and writes.
2. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Customer Profile Isolation (`/customer_profiles/{customerId}`)**:
   - Only the profile owner (`request.auth.uid == customerId`) or a verified roastery admin (`prem.yadav.21.12.2006@gmail.com`) can read (`get`) or write their profile and cart.
   - `uid` in the document payload must strictly match `request.auth.uid` and `customerId`.
4. **Delivery Agent Registry (`/delivery_agents/{agentId}`)**:
   - Only the agent (`request.auth.uid == agentId`) or roastery admin can create/update their agent record.
   - Only registered delivery agents (`exists(/databases/$(database)/documents/delivery_agents/$(request.auth.uid))`) or roastery admin can read/list delivery agents.
5. **Delivery Order Lifecycle (`/delivery_orders/{orderId}`)**:
   - On creation, `customerId == request.auth.uid`, `status == 'pending'`, and `createdAt == request.time`.
   - Terminal states (`delivered`, `cancelled`) are locked against non-admin updates.
   - `list` queries are strictly guarded by `resource.data.customerId == request.auth.uid || resource.data.assignedAgentId == request.auth.uid || isRegisteredAgent() || isAdmin()`.

## 2. The "Dirty Dozen" Payloads

1. **Unauthenticated Customer Profile Write**: `auth = null`, creating `/customer_profiles/user_1` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: `auth.token.email = "prem.yadav.21.12.2006@gmail.com"`, `email_verified = false` -> `PERMISSION_DENIED`.
3. **Cross-User PII Leak**: `auth.uid = "attacker"` reading `/customer_profiles/victim_1` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Profile**: Adding `isAdmin: true` to `/customer_profiles/user_1` -> `PERMISSION_DENIED` (`hasOnly` check fails).
5. **UID Spoofing on Order Creation**: `auth.uid = "attacker"` creating order with `customerId: "victim"` -> `PERMISSION_DENIED`.
6. **Direct Order Status Skip on Creation**: Creating order with `status: "delivered"` instead of `"pending"` -> `PERMISSION_DENIED`.
7. **Terminal State Mutation**: Non-admin updating an order whose existing `status == "delivered"` -> `PERMISSION_DENIED`.
8. **Immutable Field Tampering**: Updating `customerId` or `createdAt` on an existing `/delivery_orders/{orderId}` -> `PERMISSION_DENIED`.
9. **Resource Poisoning (Oversized String)**: Setting `savedAddress` to a 5,000-character string (> 300 max) -> `PERMISSION_DENIED`.
10. **ID Poisoning**: Creating `/delivery_orders/invalid$id!@#` -> `PERMISSION_DENIED` (`isValidId` regex guard fails).
11. **Fake Client Timestamp**: Creating a profile or order with a past/future `createdAt != request.time` -> `PERMISSION_DENIED`.
12. **Unauthorized Order Scraping**: Non-agent user listing `/delivery_orders` without filtering by `customerId == request.auth.uid` -> `PERMISSION_DENIED`.
