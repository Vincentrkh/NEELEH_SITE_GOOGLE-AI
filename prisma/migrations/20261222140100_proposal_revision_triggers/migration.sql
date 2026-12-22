-- Ensure immutable snapshot triggers exist on ProductionProposalRevision for databases
-- where the Phase 1A table was created without engine-level triggers.
-- Strictly idempotent and additive.

CREATE TRIGGER IF NOT EXISTS "ProductionProposalRevision_no_update"
BEFORE UPDATE ON "ProductionProposalRevision"
BEGIN
    SELECT RAISE(ABORT, 'ProductionProposalRevision rows are immutable and cannot be updated');
END;

CREATE TRIGGER IF NOT EXISTS "ProductionProposalRevision_no_delete"
BEFORE DELETE ON "ProductionProposalRevision"
BEGIN
    SELECT RAISE(ABORT, 'ProductionProposalRevision rows are immutable and cannot be deleted');
END;
