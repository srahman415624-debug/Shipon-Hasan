# Security Specification & Red Team Test Plan

## 1. Data Invariants
1. **Default-Deny Baseline**: Any unspecified collection or path is strictly denied (`allow read, write: if false`).
2. **Admin Role Integrity**: Admin privileges require `request.auth != null`, `request.auth.token.email_verified == true`, and either an existing `/admins/{uid}` document or the verified bootstrap admin email (`shiponhasan857@gmail.com`). Users cannot self-escalate by writing to `/admins/{uid}`.
3. **Student PII Isolation**:
   - `/students/{studentId}` is strictly Admin-only for all read and write operations.
   - `/admissionApplications/{applicationId}` permits public `create` ONLY with `status == 'pending'`, bounded field sizes, and atomic creation of `/applicationTracking/{trackingNumber}`. Public `get`, `list`, `update`, and `delete` are denied to prevent exposing applicant PII or uploaded documents.
   - `/applicationTracking/{trackingId}` permits `get` ONLY by exact tracking number (`allow list: if false`) and contains zero PII.
   - `/results/{resultId}` is strictly Admin-only. Public result checking goes through `/resultLookup/{lookupId}` with `allow list: if false` and `allow get: if isValidId(lookupId) && resource.data.isPublished == true`.
4. **Contact Message Privacy**: `/messages/{messageId}` permits public `create` ONLY with `status == 'unread'` and valid bounded fields; `read`, `update`, and `delete` are strictly Admin-only.
5. **Unpublished Content Gate**: Public `get` and `list` on `/notices`, `/routines`, `/galleries`, and `/documents` enforce `resource.data.isPublished == true` unless `isAdmin()`.
6. **Temporal Integrity & Field Allowlisting**: All `create` operations validate `hasAll` + `hasOnly` and `createdAt == request.time`; all `update` operations invoke `isValid[Entity](incoming())`, enforce `affectedKeys().hasOnly(...)`, preserve immutable fields (`createdAt`, `trackingNumber`, `authorUid`), and check `updatedAt == request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Escalation**: Unprivileged signed-in user attempts `CREATE /admins/{myUid}` with `role: "super_admin"`. Expected: `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: User with `email_verified: false` and matching admin email attempts `WRITE /notices/n1`. Expected: `PERMISSION_DENIED`.
3. **Admission PII Scraping**: Public or non-admin signed-in user attempts `LIST /admissionApplications` or `GET /admissionApplications/app1`. Expected: `PERMISSION_DENIED`.
4. **Student Directory Scraping**: Non-admin user attempts `LIST /students`. Expected: `PERMISSION_DENIED`.
5. **Application Status Pre-Approval Attack**: Public applicant submits `CREATE /admissionApplications/app1` with `status: "approved"`. Expected: `PERMISSION_DENIED`.
6. **Orphaned Application Without Tracking Sync**: Public applicant submits `CREATE /admissionApplications/app1` without batching `CREATE /applicationTracking/{trackingNumber}`. Expected: `PERMISSION_DENIED` (`existsAfter` guard).
7. **Shadow Field Injection on Notice**: Admin or attacker submits `CREATE /notices/n1` with extra ghost field `isVerifiedByBoard: true`. Expected: `PERMISSION_DENIED` (`hasOnly` guard).
8. **Path Poisoning (Oversized ID)**: Attacker submits `CREATE /messages/<200-char-junk-id>` or special characters `../admin`. Expected: `PERMISSION_DENIED` (`isValidId` guard).
9. **Timestamp Spoofing**: Applicant submits `CREATE /messages/m1` with backdated `createdAt` (`!= request.time`). Expected: `PERMISSION_DENIED`.
10. **Result Bulk Enumeration**: Visitor attempts `LIST /resultLookup` or `LIST /results` to harvest all student grades. Expected: `PERMISSION_DENIED`.
11. **Unpublished Notice Leak**: Visitor attempts `GET /notices/draft1` where `isPublished: false`. Expected: `PERMISSION_DENIED`.
12. **Contact Inbox Read Leak**: Non-admin signed-in user attempts `LIST /messages` to read visitor emails/phones. Expected: `PERMISSION_DENIED`.
