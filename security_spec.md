# TAR TECH Security Specification (Phase 0)

## 1. Data Invariants
1. A wallet cannot be initialized with a non-zero balance (`balance == 0` on create).
2. A regular user can never increase their own `wallets/{userId}.balance` directly. Only an Admin/Developer (`isAdmin()`) can credit a wallet when approving a `topupRequests/{requestId}`.
3. A user can only deduct from their own wallet if an atomic batch simultaneously creates an `orders/{orderId}` whose `totalAmount` equals `existing.balance - incoming.balance` and `userId == request.auth.uid`.
4. PII (`email`, `phone`) is isolated in `users/{userId}/private/info` and restricted strictly to the owner or an admin.
5. Admin/developer privileges (`admins/{adminId}`) can never be self-assigned by non-admin users; only the bootstrapped admin (`thanattadaainang57@gmail.com` with `email_verified == true`) or existing admins can create/modify `admins` documents.
6. Top-up requests are immutable once approved or rejected (`existing.status == 'pending'`), and deletion is disabled for financial audit trails.
7. Product creation, price changes, and deletion are strictly restricted to `isAdmin()`.
8. Every string field is length-bounded, every document ID is regex-checked (`^[a-zA-Z0-9_\-]+$`), and all `createdAt` / `updatedAt` timestamps must equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Credit Wallet on Create**: `wallets/u1` create `{ userId: "u1", balance: 5000, ... }` -> `PERMISSION_DENIED`.
2. **Self-Credit Wallet on Update**: `wallets/u1` update `{ balance: 99999 }` as non-admin -> `PERMISSION_DENIED`.
3. **Wallet Spend Without Order**: `wallets/u1` update `{ balance: 0, lastOrderId: "fake" }` without creating `orders/fake` in same batch -> `PERMISSION_DENIED`.
4. **Mismatched Order Deduction**: `wallets/u1` deducts 10 THB while `orders/o1` claims `totalAmount: 1000` -> `PERMISSION_DENIED`.
5. **Self-Approve Topup**: `topupRequests/t1` update `{ status: "approved" }` by request owner -> `PERMISSION_DENIED`.
6. **Self-Promote to Admin**: `admins/u1` create `{ uid: "u1", role: "admin" }` by non-admin -> `PERMISSION_DENIED`.
7. **Unverified Admin Email Spoof**: Request with admin email token where `email_verified == false` -> `PERMISSION_DENIED`.
8. **Shadow Field Injection**: `products/p1` create with extra field `hiddenDiscount: true` -> `PERMISSION_DENIED`.
9. **PII Blanket Read**: Non-owner authenticated user reading `users/other/private/info` -> `PERMISSION_DENIED`.
10. **Cross-User Order Scraping (`list`)**: Non-admin querying `orders` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
11. **ID Poisoning**: Document creation with 500-char ID or `/` characters -> `PERMISSION_DENIED`.
12. **Client Timestamp Tampering**: Creating `topupRequests/t2` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
