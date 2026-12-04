# Security Specification — Takwa Realtor Homes Limited

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every Firestore path not explicitly matched is denied for all reads and writes.
2. **No Self-Assigned Admin/Staff Roles**: Users creating `/users/{userId}` can only assign themselves `role: 'visitor'` or `'owner'` or `'agent'` (pending company verification — `'agent'` request is recorded in `accountType`, while elevated roles `'staff'` and `'super_admin'` can ONLY be assigned by an existing `super_admin` or the bootstrapped owner email `imransft.ml@gmail.com` with `email_verified == true`).
3. **Public Property Moderation Gate**: Unauthenticated visitors and non-owning users can ONLY read or list documents in `/properties` where `resource.data.approvalStatus == 'approved'`.
4. **Property Ownership & Approval Lock**: External owners/agents creating a property MUST set `ownerId == request.auth.uid`, `featured == false`, and `approvalStatus in ['pending', 'draft']`. On update, non-admin owners cannot change `ownerId`, `createdAt`, `featured`, or set `approvalStatus` to `'approved'` or `'rejected'`.
5. **PII Isolation**: `/users/{userId}` contains `email` and `phone` and may only be read by `request.auth.uid == userId` or `isAdminOrStaff()`.
6. **Immutable Audit Trail**: `/auditLogs/{logId}` cannot be updated or deleted by anyone.
7. **Temporal Integrity**: All `createdAt` fields on creation and `updatedAt` fields on creation/update must match `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Privilege Escalation on Create**: `POST /users/attacker` with `{ role: "super_admin", accountType: "super_admin" }` -> `PERMISSION_DENIED`.
2. **Self-Privilege Escalation on Update**: `PATCH /users/attacker` changing `role` from `"owner"` to `"super_admin"` -> `PERMISSION_DENIED`.
3. **Spoofed Admin Email without Verification**: User with `email: "imransft.ml@gmail.com"` and `email_verified: false` attempting admin write -> `PERMISSION_DENIED`.
4. **Auto-Approve Own Property on Create**: `POST /properties/p1` with `{ approvalStatus: "approved", featured: true }` by non-admin -> `PERMISSION_DENIED`.
5. **Self-Approve Property on Update**: Owner updating their `pending` property to `approvalStatus: "approved"` -> `PERMISSION_DENIED`.
6. **Hijack Another User's Property**: Non-admin user updating `/properties/otherProp` where `ownerId != request.auth.uid` -> `PERMISSION_DENIED`.
7. **Shadow Ghost Field Injection**: Creating/updating a property with an undeclared field `{ internalBypass: true }` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Creating `/properties/<1500_char_string>` -> `PERMISSION_DENIED` (`isValidId` rejects `>128` chars or invalid characters).
9. **PII Blanket Read**: Authenticated user A reading `/users/userB` -> `PERMISSION_DENIED`.
10. **Scrape Pending/Rejected Properties**: Visitor querying `/properties` without filtering `approvalStatus == 'approved'` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Creating a property with backdated `createdAt` != `request.time` -> `PERMISSION_DENIED`.
12. **Audit Log Tampering**: Admin or user attempting `UPDATE` or `DELETE` on `/auditLogs/log1` -> `PERMISSION_DENIED`.
