# Confidential File Storage & Customer Portal Architecture (Target Design)

**Current Implementation Status:**
- **Confidential CAD/BIM File Uploads:** **`DISABLED`** (intentionally kept off during remediation).
- **External Customer Portal:** **`DISABLED`** (must remain off until multi-tenant isolation, authentication, and security testing are fully verified).
- **Rule:** Do **not** accept, email, or upload confidential client drawings (`RVT`, `DWG`, `PLN`, `IFC`, signed PDFs) to the web server or `public/uploads/`.

---

## 1. Why Current `public/uploads/` Is Unsuitable for Client Files

The legacy Academy upload folder (`public/uploads/`) serves static assets directly from the web host without tenant-scoped authorization, virus scanning, encryption at rest, or expiring signed URLs. Client architectural/BIM deliverables must **never** be placed in `public/uploads/`.

---

## 2. Target Secure Architecture

| Layer | Requirement | Implementation Specification |
|---|---|---|
| **Storage Backend** | Private Object Storage | S3-compatible private bucket (no public ACLs, Block Public Access ON, separate bucket per environment). Choose hosting region compatible with applicable laws/sanctions and client contracts. |
| **Encryption** | At rest & in transit | TLS 1.2+ in transit; AES-256 server-side encryption (SSE-KMS or provider-managed CMK) at rest. |
| **Upload Flow** | Presigned short-lived PUT | Server checks auth + RBAC + tenant ownership + file extension/size allowlist, writes metadata record with status `QUARANTINE`, returns 5-minute presigned upload URL. |
| **Malware Scanning** | Mandatory async scan | Quarantine bucket → automated scanner (e.g., ClamAV / managed scanner) verifies SHA-256, MIME magic bytes, and zero malware before promoting status to `CLEAN`. Files in `QUARANTINE` or `INFECTED` cannot be downloaded. |
| **Download Flow** | Expiring signed URLs | Server validates authenticated user + project/tenant membership + `CLEAN` status, logs download event, returns 5-minute presigned GET URL with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`. |
| **Versioning** | Immutable revisions | Bucket versioning enabled; every deliverable revision creates a distinct immutable object key (`projects/{projectId}/deliverables/{deliverableId}/rev-{n}/{uuid}.ext`). |
| **Access Logs** | Tamper-evident audit | Bucket access logs + application `AuditLog` capturing `actorId`, `ip`, `fileId`, `action` (`UPLOAD_INIT`, `SCAN_PASS`, `DOWNLOAD`, `DELETE`), timestamp. |
| **Retention & Deletion** | Explicit lifecycle | Default retention period agreed per MSA/SOW (e.g., 90 days post-final acceptance unless extended), automated lifecycle expiry rules, documented cryptographic/hard-delete workflow upon written client request or NDA termination. |
| **Processors & Region** | Written disclosure | Document exact legal name, country, hosting region, and DPA of the chosen storage provider in `src/config/legal-framework.ts` before enabling uploads. |

---

## 3. Prerequisites Before Enabling the External Customer Portal

1. Separate `CUSTOMER` role with zero `dashboard.*` or cross-tenant permissions.
2. Row-level tenant scoping enforced centrally on every query (`companyId` + `contactId` derived strictly from authenticated session, never from request params/body).
3. Automated negative IDOR test suite verifying Customer A cannot read/mutate Customer B's requests, proposals, projects, deliverables, communications, or files.
4. MFA / strong email-verification onboarding + short session TTL.
5. Legal DPA + signed NDA executed before confidential project exchange.
6. Independent staging penetration test (Strix or equivalent) completed with zero open Critical/High issues.
