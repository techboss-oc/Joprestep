# Security Specification — JOPRESTEP HOTELS LIMITED

## 1. Data Invariants

1. **Default Deny**: All unmatched paths under `/databases/{database}/documents` are denied by default.
2. **PII Isolation**: User profiles (`/users/{userId}`), reservations (`/bookings/{bookingId}`), concierge inquiries (`/conciergeRequests/{requestId}`), event inquiries (`/eventInquiries/{inquiryId}`), and newsletter records (`/newsletter/{subId}`) contain PII (`email`, `phone`, `guestName`). Read/list access is strictly limited to the verified resource owner (`resource.data.guestUid == request.auth.uid`) or authorized staff roles—never blanket `isSignedIn()`.
3. **Zero Client Privilege Escalation**: Staff roles in `/staff/{staffId}` can only be created, modified, or deleted by a verified `super_admin` (including bootstrapped super admin `onyekachukwunjokuo.c@gmail.com` with `email_verified == true`). Guests cannot set or elevate roles.
4. **Payment Integrity**: Guests creating bookings from the client cannot mark `paymentStatus` as `'paid'` or `'deposit_paid'` directly; initial guest-created bookings must begin with `paymentStatus in ['unpaid', 'pending_verification']` and `status == 'pending'`. Only verified staff or server-verified payment flows may confirm payment status.
5. **Terminal State Locking**: Once a booking reaches `'checked_out'` or `'cancelled'`, or a restaurant order reaches `'completed'` or `'cancelled'`, non-admin updates are blocked.
6. **Temporal & ID Integrity**: All document IDs on single-document operations satisfy `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Immutable fields (`uid`, `guestUid`, `createdAt`, `reference`) cannot be altered after creation.
7. **Volumetric Bounds**: Every string field has an explicit `.size()` upper bound, and every array field (`amenities`, `images`, `favouriteRoomIds`, `items`) has a bounded `.size() <= MAX` guard.
8. **Immutable Audit Logs**: `/auditLogs/{logId}` is append-only for authorized staff; update and delete are unconditionally denied.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Shadow Field Injection on User Profile**: Authenticated guest attempts `users/{uid}` update injecting `{ isAdmin: true, role: "super_admin" }` -> Blocked by strict `hasOnly()` + `isValidUserProfile()`.
2. **Cross-User PII Read**: Authenticated guest A attempts `get` on `users/{guestB}` or `bookings/{bookingOfB}` -> Blocked by `isOwnerOrAdmin` check.
3. **Blanket Collection Scraping**: Authenticated guest attempts unrestricted `list` on `/bookings` without `guestUid == request.auth.uid` filter -> Blocked by `allow list: if isStaff() || (isSignedIn() && resource.data.guestUid == request.auth.uid)`.
4. **Email Spoofing Admin Bypass**: User with admin email string but `email_verified: false` attempts staff write on `/rooms/{roomId}` -> Blocked by `request.auth.token.email_verified == true`.
5. **Client-Side Paid Booking Spoofing**: Guest creates booking with `{ paymentStatus: "paid", status: "confirmed", amountPaid: 250000 }` -> Blocked by guest create gate requiring `paymentStatus in ['unpaid', 'pending_verification'] && status == 'pending' && amountPaid == 0`.
6. **Terminal State Re-opening**: Guest attempts to change a `'cancelled'` booking back to `'confirmed'` -> Blocked by terminal state lock + guest `affectedKeys().hasOnly(['status', 'specialRequests', 'updatedAt'])` action guard.
7. **ID Poisoning / Denial of Wallet**: Attacker writes document with 2KB ID `/rooms/aaaa...` -> Blocked by `isValidId(roomId)`.
8. **Unbounded Array / Payload Bloat**: Attacker submits `favouriteRoomIds` with 200 items or 50KB `specialRequests` string -> Blocked by `.size() <= 50` and `.size() <= 800`.
9. **Unauthorized Menu Price Tampering**: Non-staff user attempts `update` on `/menuItems/{itemId}` setting `price: 1` -> Blocked by `hasRole(['super_admin', 'hotel_manager', 'restaurant_manager'])`.
10. **Self-Assigned Staff Escalation**: Authenticated guest attempts `create` on `/staff/{myUid}` with `{ role: "super_admin", active: true }` -> Blocked by `isSuperAdmin()`.
11. **Audit Log Tampering / Deletion**: Even a `super_admin` attempts `update` or `delete` on `/auditLogs/{logId}` -> Blocked by `allow update, delete: if false;`.
12. **Owner Immutability Hijack**: Guest updates their booking attempting to reassign `guestUid` to another user -> Blocked by `incoming().guestUid == existing().guestUid` and `affectedKeys().hasOnly(...)`.
