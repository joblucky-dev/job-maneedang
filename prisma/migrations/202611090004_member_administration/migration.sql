-- AlterTable
ALTER TABLE "member_profiles" ADD COLUMN     "administrationCompanyId" TEXT;

-- AlterTable
ALTER TABLE "active_day_ledger" ALTER COLUMN "policyVersionId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "legacy_member_records" ADD COLUMN     "activatedMemberId" TEXT,
ADD COLUMN     "activationResetTokenId" TEXT,
ADD COLUMN     "activationUserId" TEXT,
ADD COLUMN     "companyId" TEXT,
ADD COLUMN     "importBatchId" UUID,
ADD COLUMN     "importMetadataCiphertext" TEXT;

-- CreateTable
CREATE TABLE "legacy_member_import_batches" (
    "id" UUID NOT NULL,
    "companyId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "state" TEXT NOT NULL DEFAULT 'PREVIEW',
    "fileFingerprint" TEXT NOT NULL,
    "payloadCiphertext" TEXT,
    "dataUseReference" TEXT NOT NULL,
    "report" JSONB NOT NULL,
    "appliedCount" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "legacy_member_import_batches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "member_admin_operations" (
    "id" UUID NOT NULL,
    "companyId" TEXT NOT NULL,
    "memberId" TEXT,
    "legacyRecordId" UUID,
    "actorUserId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "amount" DECIMAL(18,2),
    "before" JSONB NOT NULL,
    "after" JSONB NOT NULL,
    "reason" TEXT NOT NULL,
    "policyReference" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "member_admin_operations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "legacy_member_import_batches_companyId_createdAt_idx" ON "legacy_member_import_batches"("companyId", "createdAt");

-- CreateIndex
CREATE INDEX "legacy_member_import_batches_companyId_fileFingerprint_idx" ON "legacy_member_import_batches"("companyId", "fileFingerprint");

-- CreateIndex
CREATE UNIQUE INDEX "member_admin_operations_idempotencyKey_key" ON "member_admin_operations"("idempotencyKey");

-- CreateIndex
CREATE INDEX "member_admin_operations_companyId_memberId_kind_createdAt_idx" ON "member_admin_operations"("companyId", "memberId", "kind", "createdAt");

-- CreateIndex
CREATE INDEX "member_admin_operations_legacyRecordId_createdAt_idx" ON "member_admin_operations"("legacyRecordId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "legacy_member_records_activationUserId_key" ON "legacy_member_records"("activationUserId");

-- CreateIndex
CREATE UNIQUE INDEX "legacy_member_records_activatedMemberId_key" ON "legacy_member_records"("activatedMemberId");

-- CreateIndex
CREATE INDEX "legacy_member_records_importBatchId_idx" ON "legacy_member_records"("importBatchId");

-- CreateIndex
CREATE INDEX "legacy_member_records_companyId_status_idx" ON "legacy_member_records"("companyId", "status");

-- AddForeignKey
ALTER TABLE "legacy_member_records" ADD CONSTRAINT "legacy_member_records_importBatchId_fkey" FOREIGN KEY ("importBatchId") REFERENCES "legacy_member_import_batches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Scope and referential integrity are server-owned; no member data is backfilled.
ALTER TABLE member_profiles ADD CONSTRAINT member_administration_company_fk FOREIGN KEY ("administrationCompanyId") REFERENCES partners(id) ON DELETE RESTRICT;
ALTER TABLE legacy_member_import_batches ADD CONSTRAINT legacy_import_company_fk FOREIGN KEY ("companyId") REFERENCES partners(id) ON DELETE RESTRICT;
ALTER TABLE legacy_member_import_batches ADD CONSTRAINT legacy_import_creator_fk FOREIGN KEY ("createdById") REFERENCES users(id) ON DELETE RESTRICT;
ALTER TABLE legacy_member_import_batches ADD CONSTRAINT legacy_import_approver_fk FOREIGN KEY ("approvedById") REFERENCES users(id) ON DELETE RESTRICT;
ALTER TABLE legacy_member_records ADD CONSTRAINT legacy_record_company_fk FOREIGN KEY ("companyId") REFERENCES partners(id) ON DELETE RESTRICT;
ALTER TABLE legacy_member_records ADD CONSTRAINT legacy_activation_user_fk FOREIGN KEY ("activationUserId") REFERENCES users(id) ON DELETE RESTRICT;
ALTER TABLE legacy_member_records ADD CONSTRAINT legacy_activation_member_fk FOREIGN KEY ("activatedMemberId") REFERENCES member_profiles(id) ON DELETE RESTRICT;
ALTER TABLE member_admin_operations ADD CONSTRAINT member_admin_company_fk FOREIGN KEY ("companyId") REFERENCES partners(id) ON DELETE RESTRICT;
ALTER TABLE member_admin_operations ADD CONSTRAINT member_admin_member_fk FOREIGN KEY ("memberId") REFERENCES member_profiles(id) ON DELETE RESTRICT;
ALTER TABLE member_admin_operations ADD CONSTRAINT member_admin_legacy_fk FOREIGN KEY ("legacyRecordId") REFERENCES legacy_member_records(id) ON DELETE RESTRICT;
ALTER TABLE member_admin_operations ADD CONSTRAINT member_admin_actor_fk FOREIGN KEY ("actorUserId") REFERENCES users(id) ON DELETE RESTRICT;
ALTER TABLE member_admin_operations ADD CONSTRAINT member_admin_operation_kind CHECK (kind IN ('DAYS','POINTS','ADMIN_PV','TIER','ACTIVATE'));
ALTER TABLE member_admin_operations ADD CONSTRAINT member_admin_positive_amount CHECK ((kind IN ('DAYS','POINTS','ADMIN_PV') AND amount IS NOT NULL AND amount > 0) OR (kind IN ('TIER','ACTIVATE') AND amount IS NULL));
ALTER TABLE member_admin_operations ADD CONSTRAINT member_admin_reason CHECK (length(trim(reason)) >= 8);
ALTER TABLE active_day_ledger ADD CONSTRAINT active_day_admin_policy CHECK ("policyVersionId" IS NOT NULL OR ("eventType" = 'ADMIN_ADJUSTMENT' AND "sourceType" = 'OWNER_MEMBER_ADJUSTMENT_V1'));
CREATE FUNCTION preserve_member_admin_operation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Administrative ledgers are append-only; record a new correction'; END $$;
CREATE TRIGGER member_admin_operation_immutable BEFORE UPDATE OR DELETE ON member_admin_operations FOR EACH ROW EXECUTE FUNCTION preserve_member_admin_operation();
