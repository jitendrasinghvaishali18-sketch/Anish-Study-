# Anish Study Security Specification (Phase 0)

## 1. Data Invariants
1. **Owner & Admin Isolation**: Only verified admins (bootstrapped admin `jitendrasinghvaishali18@gmail.com` with `email_verified == true` or UIDs listed in `/admins/{uid}`) may create, update, or delete `siteSettings`, `courses`, `lessons`, `notes`, `quizzes`, or modify any student's `role` or `status`.
2. **PII Isolation**: User profiles (`/users/{userId}`) contain student emails and account statuses. `get` is strictly restricted to `isOwner(userId) || isAdmin()`, and `list` is strictly restricted to `isAdmin()`.
3. **No Self-Promotion**: When creating `/users/{userId}`, `role` MUST be `'student'`, `status` MUST be `'active'`, `uid` MUST match `request.auth.uid`, and `request.auth.token.email_verified == true`.
4. **Relational Integrity**: Lessons, notes, and quizzes cannot be orphaned—on creation, `exists(/databases/$(database)/documents/courses/$(incoming().courseId))` is enforced. Quiz attempts and lesson progress must reference valid parent documents and belong to `request.auth.uid`.
5. **Temporal Integrity**: All `createdAt`, `updatedAt`, and `completedAt` fields must equal `request.time`.
6. **Immutable Fields**: `uid`, `createdAt`, and `userId` cannot change on update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Admin Promotion**: Student sends `POST /users/{uid}` with `{ role: "admin", status: "active", ... }` -> MUST return `PERMISSION_DENIED`.
2. **Shadow Field Injection**: Student updates `/users/{uid}` with `{ displayName: "Test", isVerified: true }` -> MUST return `PERMISSION_DENIED`.
3. **Role Escalation Update**: Student updates `/users/{uid}` changing `role` from `"student"` to `"admin"` -> MUST return `PERMISSION_DENIED`.
4. **Suspended Bypass**: Suspended student attempts to update `status` to `"active"` -> MUST return `PERMISSION_DENIED`.
5. **PII Cross-Read**: Student A attempts `get /users/{studentB}` or `list /users` -> MUST return `PERMISSION_DENIED`.
6. **Unverified Email Spoof**: Unverified user (`email_verified: false`) attempts to spoof admin email or write `/users/{uid}` -> MUST return `PERMISSION_DENIED`.
7. **ID Poisoning**: Attacker writes `/courses/aaa...2000chars` -> MUST return `PERMISSION_DENIED` via `isValidId()`.
8. **Orphaned Lesson Creation**: Attacker (or admin) creates `/lessons/l1` with nonexistent `courseId` -> MUST return `PERMISSION_DENIED`.
9. **Student Course Tampering**: Ordinary student tries to create or update `/courses/{id}` or `/siteSettings/main` -> MUST return `PERMISSION_DENIED`.
10. **Quiz Attempt Spoofing**: Student A creates `/quizAttempts/att1` with `userId: studentB` -> MUST return `PERMISSION_DENIED`.
11. **Unscoped List Query**: Student A executes `list /quizAttempts` without `where('userId', '==', uid)` -> MUST return `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Student creates `/quizAttempts/att1` with a backdated `createdAt` not equal to `request.time` -> MUST return `PERMISSION_DENIED`.
