-- MDG Phase 9 MP-0: isolated, disabled-by-default financial foundation.
-- Candidate only. Do not apply to Preview or Production without separate approval.

CREATE TYPE "Mp0PlanStatus" AS ENUM ('DRAFT','VERIFIED','RETIRED');
CREATE TYPE "Mp0CalculationStatus" AS ENUM ('QUOTE','BLOCKED');
CREATE TYPE "FinancialAccountType" AS ENUM ('PLATFORM_EXPENSE','MEMBER_LIABILITY','CLEARING');
CREATE TYPE "FinancialTransactionType" AS ENUM ('COMMISSION','REVERSAL','CLAWBACK');
CREATE TYPE "FinancialPostingDirection" AS ENUM ('DEBIT','CREDIT');

CREATE TABLE "marketing_plan_snapshots" (
  "id" UUID PRIMARY KEY,
  "versionCode" TEXT NOT NULL UNIQUE,
  "sourceDocumentSha256" TEXT NOT NULL,
  "goldenMatrixSha256" TEXT NOT NULL,
  "snapshotSha256" TEXT NOT NULL UNIQUE,
  "status" "Mp0PlanStatus" NOT NULL DEFAULT 'DRAFT',
  "effectiveFrom" TIMESTAMP(3),
  "ownerApprovalReferences" JSONB NOT NULL,
  "snapshot" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ck_mp0_source_hash" CHECK ("sourceDocumentSha256" ~ '^[0-9a-f]{64}$'),
  CONSTRAINT "ck_mp0_golden_hash" CHECK ("goldenMatrixSha256" ~ '^[0-9a-f]{64}$'),
  CONSTRAINT "ck_mp0_snapshot_hash" CHECK ("snapshotSha256" ~ '^[0-9a-f]{64}$')
);
CREATE INDEX "idx_mp0_plan_status_effective" ON "marketing_plan_snapshots"("status","effectiveFrom");

CREATE TABLE "commission_eligibility_proofs" (
  "id" UUID PRIMARY KEY,
  "idempotencyKey" TEXT NOT NULL UNIQUE,
  "memberId" TEXT NOT NULL,
  "sourceEventId" TEXT NOT NULL,
  "sourceType" TEXT NOT NULL,
  "eventTime" TIMESTAMP(3) NOT NULL,
  "eventRank" "MemberCommerceTier" NOT NULL,
  "activeState" TEXT NOT NULL,
  "sponsorPathSnapshotSha256" TEXT,
  "binarySnapshotSha256" TEXT,
  "qualificationSnapshotSha256" TEXT,
  "proofSha256" TEXT NOT NULL UNIQUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "uq_mp0_eligibility_source" UNIQUE ("memberId","sourceEventId","sourceType"),
  CONSTRAINT "ck_mp0_eligibility_active" CHECK ("activeState" IN ('ACTIVE','INACTIVE','NOT_REQUIRED')),
  CONSTRAINT "ck_mp0_proof_hash" CHECK ("proofSha256" ~ '^[0-9a-f]{64}$')
);
CREATE INDEX "idx_mp0_eligibility_member_time" ON "commission_eligibility_proofs"("memberId","eventTime");

CREATE TABLE "commission_calculations" (
  "id" UUID PRIMARY KEY,
  "calculationKey" TEXT NOT NULL UNIQUE,
  "contractVersion" TEXT NOT NULL,
  "contractSnapshotHash" TEXT NOT NULL,
  "eligibilityProofId" UUID,
  "beneficiaryMemberId" TEXT NOT NULL,
  "sourceEventId" TEXT NOT NULL,
  "ruleCode" TEXT NOT NULL,
  "periodKey" TEXT NOT NULL,
  "status" "Mp0CalculationStatus" NOT NULL,
  "inputSnapshot" JSONB NOT NULL,
  "outputSnapshot" JSONB NOT NULL,
  "amountMinor" BIGINT,
  "traceSha256" TEXT NOT NULL,
  "blockedCode" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fk_mp0_calculation_proof" FOREIGN KEY ("eligibilityProofId") REFERENCES "commission_eligibility_proofs"("id") ON DELETE RESTRICT,
  CONSTRAINT "uq_mp0_calculation_business_key" UNIQUE ("sourceEventId","beneficiaryMemberId","ruleCode","contractVersion","periodKey"),
  CONSTRAINT "ck_mp0_calculation_amount" CHECK ("amountMinor" IS NULL OR "amountMinor" >= 0),
  CONSTRAINT "ck_mp0_calculation_trace" CHECK ("traceSha256" ~ '^[0-9a-f]{64}$')
);
CREATE INDEX "idx_mp0_calculation_member" ON "commission_calculations"("beneficiaryMemberId","createdAt");

CREATE TABLE "financial_ledger_accounts" (
  "id" UUID PRIMARY KEY,
  "accountCode" TEXT NOT NULL UNIQUE,
  "type" "FinancialAccountType" NOT NULL,
  "memberId" TEXT,
  "currency" TEXT NOT NULL DEFAULT 'THB',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "uq_mp0_account_identity" UNIQUE ("type","memberId","currency"),
  CONSTRAINT "ck_mp0_account_currency" CHECK ("currency" = 'THB')
);

CREATE TABLE "financial_ledger_transactions" (
  "id" UUID PRIMARY KEY,
  "idempotencyKey" TEXT NOT NULL UNIQUE,
  "type" "FinancialTransactionType" NOT NULL,
  "sourceEventId" TEXT NOT NULL,
  "calculationId" UUID,
  "contractVersion" TEXT NOT NULL,
  "contractSnapshotHash" TEXT NOT NULL,
  "payloadSha256" TEXT NOT NULL,
  "reversalOfId" UUID UNIQUE,
  "currency" TEXT NOT NULL DEFAULT 'THB',
  "occurredAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fk_mp0_ledger_calculation" FOREIGN KEY ("calculationId") REFERENCES "commission_calculations"("id") ON DELETE RESTRICT,
  CONSTRAINT "fk_mp0_ledger_reversal" FOREIGN KEY ("reversalOfId") REFERENCES "financial_ledger_transactions"("id") ON DELETE RESTRICT,
  CONSTRAINT "ck_mp0_ledger_currency" CHECK ("currency" = 'THB'),
  CONSTRAINT "ck_mp0_ledger_contract_hash" CHECK ("contractSnapshotHash" ~ '^[0-9a-f]{64}$'),
  CONSTRAINT "ck_mp0_ledger_payload_hash" CHECK ("payloadSha256" ~ '^[0-9a-f]{64}$')
);
CREATE INDEX "idx_mp0_ledger_source" ON "financial_ledger_transactions"("sourceEventId","type");
CREATE INDEX "idx_mp0_ledger_calculation" ON "financial_ledger_transactions"("calculationId");

CREATE TABLE "financial_ledger_postings" (
  "id" UUID PRIMARY KEY,
  "transactionId" UUID NOT NULL REFERENCES "financial_ledger_transactions"("id") ON DELETE RESTRICT,
  "accountId" UUID NOT NULL REFERENCES "financial_ledger_accounts"("id") ON DELETE RESTRICT,
  "direction" "FinancialPostingDirection" NOT NULL,
  "amountMinor" BIGINT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ck_mp0_posting_positive" CHECK ("amountMinor" > 0)
);
CREATE INDEX "idx_mp0_posting_transaction" ON "financial_ledger_postings"("transactionId","direction");
CREATE INDEX "idx_mp0_posting_account" ON "financial_ledger_postings"("accountId","createdAt");

CREATE TABLE "financial_reconciliation_runs" (
  "id" UUID PRIMARY KEY,
  "idempotencyKey" TEXT NOT NULL UNIQUE,
  "watermark" TIMESTAMP(3) NOT NULL,
  "transactionCount" INTEGER NOT NULL,
  "postingCount" INTEGER NOT NULL,
  "debitMinor" BIGINT NOT NULL,
  "creditMinor" BIGINT NOT NULL,
  "differenceMinor" BIGINT NOT NULL,
  "evidenceSha256" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ck_mp0_reconciliation_balanced" CHECK ("differenceMinor" = 0),
  CONSTRAINT "ck_mp0_reconciliation_hash" CHECK ("evidenceSha256" ~ '^[0-9a-f]{64}$')
);
CREATE INDEX "idx_mp0_reconciliation_watermark" ON "financial_reconciliation_runs"("watermark","createdAt");

CREATE OR REPLACE FUNCTION mp0_reject_immutable_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'MP0_IMMUTABLE_ROW' USING ERRCODE = '55000';
END;
$$;

CREATE TRIGGER "trg_mp0_plan_immutable" BEFORE UPDATE OR DELETE ON "marketing_plan_snapshots" FOR EACH ROW EXECUTE FUNCTION mp0_reject_immutable_mutation();
CREATE TRIGGER "trg_mp0_proof_immutable" BEFORE UPDATE OR DELETE ON "commission_eligibility_proofs" FOR EACH ROW EXECUTE FUNCTION mp0_reject_immutable_mutation();
CREATE TRIGGER "trg_mp0_calculation_immutable" BEFORE UPDATE OR DELETE ON "commission_calculations" FOR EACH ROW EXECUTE FUNCTION mp0_reject_immutable_mutation();
CREATE TRIGGER "trg_mp0_transaction_immutable" BEFORE UPDATE OR DELETE ON "financial_ledger_transactions" FOR EACH ROW EXECUTE FUNCTION mp0_reject_immutable_mutation();
CREATE TRIGGER "trg_mp0_posting_immutable" BEFORE UPDATE OR DELETE ON "financial_ledger_postings" FOR EACH ROW EXECUTE FUNCTION mp0_reject_immutable_mutation();

CREATE OR REPLACE FUNCTION mp0_assert_balanced_transaction() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  target UUID;
  posting_count BIGINT;
  debits NUMERIC;
  credits NUMERIC;
BEGIN
  target := COALESCE(NEW."transactionId", OLD."transactionId");
  SELECT count(*),
         COALESCE(sum("amountMinor") FILTER (WHERE "direction"='DEBIT'),0),
         COALESCE(sum("amountMinor") FILTER (WHERE "direction"='CREDIT'),0)
  INTO posting_count,debits,credits
  FROM "financial_ledger_postings" WHERE "transactionId"=target;
  IF posting_count < 2 OR debits <> credits THEN
    RAISE EXCEPTION 'MP0_UNBALANCED_TRANSACTION' USING ERRCODE = '23514';
  END IF;
  RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER "trg_mp0_postings_balanced"
AFTER INSERT ON "financial_ledger_postings"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION mp0_assert_balanced_transaction();
