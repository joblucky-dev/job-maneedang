-- Phase 6E: additive commission holding/release metadata only.
-- Existing wallet history remains AVAILABLE under its prior accounting semantics.
ALTER TABLE "wallet_ledger"
  ADD COLUMN "availableAt" TIMESTAMP(3),
  ADD COLUMN "holdReason" TEXT,
  ADD COLUMN "holdUntil" TIMESTAMP(3),
  ADD COLUMN "releasedAt" TIMESTAMP(3);

CREATE INDEX "idx_wallet_ledger_release"
  ON "wallet_ledger"("status", "availableAt");
