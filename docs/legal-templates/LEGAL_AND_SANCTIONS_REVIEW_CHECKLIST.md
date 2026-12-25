# Owner Legal, Sanctions & Commercial Readiness Review Checklist

> **BLOCKED — OWNER + QUALIFIED LEGAL COUNSEL ACTION REQUIRED.** No automated international payment collection, confidential file upload, or binding legal approval should proceed until the items below are completed and documented.

## 1. Legal Entity & Identity
- [ ] Confirm exact legal operator identity (sole proprietor vs registered entity) and exact authorized address (Damghan, Semnan Province, Iran — or any newly registered legal entity).
- [ ] Confirm official legal notice email, privacy contact email, and authorized signatory.
- [ ] Replace every `[PLACEHOLDER]` across `src/config/legal-framework.ts` and `docs/legal-templates/*`.

## 2. Sanctions, Export Controls & Cross-Border Trade
- [ ] Obtain qualified legal advice on applicable sanctions/export-control restrictions affecting B2B architectural/engineering services, software licenses (Autodesk/Graphisoft/etc.), cloud infrastructure, SMTP relays, and target client countries (EU, UK, US, Canada, GCC, etc.).
- [ ] Confirm prohibited/restricted jurisdictions and client screening procedure (counterparty & beneficial-ownership screening).
- [ ] Confirm whether accepting specific software files or technical drawings raises export-control obligations.

## 3. International Payment Eligibility
- [ ] Verify a lawful, compliant, documented international invoicing/payment mechanism (do **not** assume Stripe, PayPal, Wise, or direct bank wires are available).
- [ ] Confirm tax/VAT/withholding obligations for cross-border B2B services.
- [ ] Keep automated payment collection **disabled** on the website until verified.

## 4. Privacy, GDPR / UK-GDPR & Breach Assessment
- [ ] Assess legal/notification obligations arising from the historical public GitHub exposure of `db/custom.db` (containing user records and historical Academy `Lead` / `Registration` records).
- [ ] Approve cross-border transfer wording and sub-processor list in the Privacy Notice & DPA.
- [ ] Finalize data-retention windows and deletion SLA.

## 5. Contract Sign-Off
- [ ] Counsel approves final MSA, SOW, Mutual NDA, and DPA templates.
- [ ] Confirm disclaimer language clarifying non-licensed production support (no Architect/Engineer of Record stamping).
- [ ] Confirm governing law, arbitration venue, and liability cap.

## 6. Operational Go-Live Gates
- [ ] Verify live VPS infrastructure (`docs/VPS_READ_ONLY_AUDIT_CHECKLIST.md`).
- [ ] Complete public repo history scrub / private repo transition & credential rotation (`docs/SECURITY_REPO_REMEDIATION_AND_ROTATION.md`).
- [ ] Configure real SMTP + SPF/DKIM/DMARC (`docs/SMTP_MAILPIT_AND_DNS_GUIDE.md`).
- [ ] Complete isolated staging Strix security scan (`docs/STRIX_STAGING_SECURITY_PROCEDURE.md`).
- [ ] Confirm private object storage & malware scanning before ever enabling confidential file uploads (`docs/SECURE_STORAGE_ARCHITECTURE.md`).
